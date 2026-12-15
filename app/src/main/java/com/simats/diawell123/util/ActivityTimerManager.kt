package com.simats.diawell123.util

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.simats.diawell123.MainActivity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

/**
 * Persistent background timer & live notification manager for Activity Tracking.
 * Keeps running even when the user leaves ActivityTrackingScreen until paused or stopped.
 */
object ActivityTimerManager {
    private const val CHANNEL_ID = "diawell_activity_timer"
    private const val NOTIFICATION_ID = 4102
    private const val PREFS_NAME = "diawell_timer_prefs"

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private var tickerJob: Job? = null

    private val _isRunning = MutableStateFlow(false)
    val isRunning: StateFlow<Boolean> = _isRunning.asStateFlow()

    private val _elapsedSeconds = MutableStateFlow(0)
    val elapsedSeconds: StateFlow<Int> = _elapsedSeconds.asStateFlow()

    private val _activityName = MutableStateFlow("Walking")
    val activityName: StateFlow<String> = _activityName.asStateFlow()

    private val _goalMins = MutableStateFlow(30)
    val goalMins: StateFlow<Int> = _goalMins.asStateFlow()

    private fun saveState(context: Context, running: Boolean, startEpochMs: Long, accumulatedSecs: Int) {
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean("running", running)
            .putLong("start_epoch_ms", startEpochMs)
            .putInt("accumulated_secs", accumulatedSecs)
            .putString("activity", _activityName.value)
            .putInt("goal_mins", _goalMins.value)
            .apply()
    }

    fun restoreIfNeeded(context: Context) {
        if (_isRunning.value) return
        val appCtx = context.applicationContext
        val prefs = appCtx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val wasRunning = prefs.getBoolean("running", false)
        val acc = prefs.getInt("accumulated_secs", 0)
        val startMs = prefs.getLong("start_epoch_ms", 0L)
        _activityName.value = prefs.getString("activity", "Walking") ?: "Walking"
        _goalMins.value = prefs.getInt("goal_mins", 30)

        if (wasRunning && startMs > 0L) {
            val delta = ((System.currentTimeMillis() - startMs) / 1000L).toInt().coerceAtLeast(0)
            _elapsedSeconds.value = acc + delta
            startTicker(appCtx)
        } else if (acc > 0) {
            _elapsedSeconds.value = acc
        }
    }

    fun start(context: Context, activity: String, goalMinutes: Int) {
        val appCtx = context.applicationContext
        _activityName.value = activity
        _goalMins.value = goalMinutes
        if (_isRunning.value) return

        saveState(appCtx, running = true, startEpochMs = System.currentTimeMillis(), accumulatedSecs = _elapsedSeconds.value)
        startTicker(appCtx)
    }

    private fun startTicker(appCtx: Context) {
        _isRunning.value = true
        ensureChannel(appCtx)
        postNotification(appCtx)

        tickerJob?.cancel()
        tickerJob = scope.launch {
            while (_isRunning.value) {
                delay(1000L)
                if (_isRunning.value) {
                    _elapsedSeconds.value += 1
                    postNotification(appCtx)
                }
            }
        }
    }

    fun pause(context: Context) {
        val appCtx = context.applicationContext
        _isRunning.value = false
        tickerJob?.cancel()
        tickerJob = null
        saveState(appCtx, running = false, startEpochMs = 0L, accumulatedSecs = _elapsedSeconds.value)
        postNotification(appCtx, paused = true)
    }

    fun stopAndReset(context: Context) {
        val appCtx = context.applicationContext
        _isRunning.value = false
        tickerJob?.cancel()
        tickerJob = null
        _elapsedSeconds.value = 0
        saveState(appCtx, running = false, startEpochMs = 0L, accumulatedSecs = 0)
        val nm = appCtx.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
        nm?.cancel(NOTIFICATION_ID)
    }

    private fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
            if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                val ch = NotificationChannel(
                    CHANNEL_ID,
                    "Activity Timer",
                    NotificationManager.IMPORTANCE_LOW
                ).apply {
                    description = "Shows live elapsed time for your active workout"
                }
                nm.createNotificationChannel(ch)
            }
        }
    }

    private fun postNotification(context: Context, paused: Boolean = false) {
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
            val secs = _elapsedSeconds.value
            val mins = secs / 60
            val remSecs = secs % 60
            val timeStr = String.format("%02d:%02d", mins, remSecs)
            val status = if (paused) "Paused" else "Active"

            val intent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                NOTIFICATION_ID,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentTitle("${_activityName.value} • $status")
                .setContentText("Elapsed: $timeStr / Goal: ${_goalMins.value} mins")
                .setWhen(System.currentTimeMillis() - (secs * 1000L))
                .setUsesChronometer(!paused)
                .setShowWhen(true)
                .setOngoing(!paused)
                .setOnlyAlertOnce(true)
                .setContentIntent(pendingIntent)
                .build()

            nm.notify(NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // Ignore if POST_NOTIFICATIONS permission is not granted on Android 13+
        }
    }
}
