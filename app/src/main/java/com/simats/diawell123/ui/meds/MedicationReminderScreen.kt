package com.simats.diawell123.ui.meds
import com.simats.diawell123.ui.theme.AppTheme

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Medication
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material.icons.rounded.Store
import androidx.compose.material.icons.rounded.Style
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.NotificationManagerCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simats.diawell123.data.local.SessionManager
import com.simats.diawell123.data.model.MedicationItem
import com.simats.diawell123.data.model.resolveMedEmoji
import com.simats.diawell123.ui.diet.IosLiquidGlassButton
import com.simats.diawell123.ui.diet.StyledBackButton
import com.simats.diawell123.ui.theme.Diawell123Theme
import com.simats.diawell123.util.DiaWellNotificationHelper
import com.simats.diawell123.util.MedicationStatusUpdater

@Composable
fun MedicationReminderScreen(
    modifier: Modifier = Modifier,
    medication: MedicationItem? = null,
    viewModel: MedsViewModel = viewModel(),
    onBackClick: () -> Unit = {},
    onTakenClick: () -> Unit = {},
    onSnoozeClick: () -> Unit = {},
    onSkipClick: () -> Unit = {},
) {
    val detailState by viewModel.detailState.collectAsState()
    val context = LocalContext.current

    LaunchedEffect(medication) {
        if (medication != null && detailState.medication?.id != medication.id) {
            viewModel.setSelectedMedication(medication)
        }
    }

    val activeMed = detailState.medication ?: medication

    val medId = activeMed?.id ?: 0
    val medName = activeMed?.name?.ifBlank { "Metformin" } ?: "Metformin"
    val medDose = activeMed?.dose?.ifBlank { "500 mg • 1 Tablet" } ?: "500 mg • 1 Tablet"
    val medTime = activeMed?.reminderTime?.ifBlank { "8:00 PM" } ?: "8:00 PM"
    val medTiming = activeMed?.timing?.ifBlank { "After Meal" } ?: "After Meal"
    val isDailySchedule = activeMed?.frequency?.trim().equals("Daily", ignoreCase = true)
    val medDate = formatMedicationScheduleLabel(activeMed?.reminderDate, activeMed?.frequency)
    val medStatus = activeMed?.status?.ifBlank { "Upcoming" } ?: "Upcoming"
    val medNotes = activeMed?.notes?.ifBlank { "Follow prescribed routine and drink water." } ?: "Follow prescribed routine and drink water."

    Box(
        modifier = modifier
            .fillMaxSize()
            .systemBarsPadding(),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            // Top Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                StyledBackButton(onBackClick = onBackClick)

                Spacer(modifier = Modifier.width(12.dp))

                Text(
                    text = "Medication Reminder",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                    modifier = Modifier.weight(1f),
                )
            }

            Spacer(modifier = Modifier.height(28.dp))

            // Pill Circle Illustration
            Box(
                modifier = Modifier
                    .size(90.dp)
                    .clip(CircleShape)
                    .background(if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF)),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = resolveMedEmoji(activeMed?.dosageForm, medName),
                    fontSize = 44.sp
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = "A gentle nudge for\nyour daily routine.",
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                color = AppTheme.colors.textPrimary,
                textAlign = TextAlign.Center,
                lineHeight = 28.sp,
            )

            Spacer(modifier = Modifier.height(24.dp))

            // Reminder Detail Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(AppTheme.colors.cardBackground)
                    .border(1.dp, AppTheme.colors.border, RoundedCornerShape(16.dp))
                    .padding(18.dp),
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF))
                                    .padding(horizontal = 8.dp, vertical = 3.dp),
                            ) {
                                Text(
                                    text = medDate,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFA855F7),
                                )
                            }

                            val (statusTextColor, statusBgColor) = resolveMedsStatusColors(medStatus)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (AppTheme.colors.isDark) statusTextColor.copy(alpha = 0.2f) else statusBgColor)
                                    .padding(horizontal = 8.dp, vertical = 3.dp),
                            ) {
                                Text(
                                    text = formatMedsStatusLabel(medStatus),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = statusTextColor,
                                )
                            }
                        }

                        Text(
                            text = medTime,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (AppTheme.colors.isDark) Color(0xFFF0ABFC) else Color(0xFF7E22CE),
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = medName,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppTheme.colors.textPrimary,
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = medDose,
                        fontSize = 13.sp,
                        color = AppTheme.colors.textSecondary,
                    )

                    Text(
                        text = "$medTiming • ${if (isDailySchedule) "Daily Repeating" else "Single Alarm"}",
                        fontSize = 11.sp,
                        color = AppTheme.colors.textMuted,
                    )

                    // Enriched Clinical Dataset Details
                    if (activeMed?.primaryIngredient?.isNotBlank() == true ||
                        activeMed?.therapeuticClass?.isNotBlank() == true ||
                        activeMed?.manufacturer?.isNotBlank() == true
                    ) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(AppTheme.colors.secondaryBackground)
                                .padding(10.dp),
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                if (!activeMed.primaryIngredient.isNullOrBlank()) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Science, null, tint = Color(0xFF2E7D32), modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Active: ${activeMed.primaryIngredient}",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF2E7D32),
                                        )
                                    }
                                }
                                if (!activeMed.therapeuticClass.isNullOrBlank()) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Style, null, tint = Color(0xFFA855F7), modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Class: ${activeMed.therapeuticClass}",
                                            fontSize = 10.5.sp,
                                            color = Color(0xFFA855F7),
                                        )
                                    }
                                }
                                if (!activeMed.manufacturer.isNullOrBlank() || !activeMed.packaging.isNullOrBlank()) {
                                    val mfdPack = listOf(activeMed.manufacturer, activeMed.packaging)
                                        .filter { it.isNotBlank() }
                                        .joinToString(" • ")
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Store, null, tint = AppTheme.colors.textSecondary, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = mfdPack,
                                            fontSize = 10.5.sp,
                                            color = AppTheme.colors.textSecondary,
                                        )
                                    }
                                }
                            }
                        }
                    }

                    if (medNotes.isNotBlank()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Note: $medNotes",
                            fontSize = 11.sp,
                            color = AppTheme.colors.textSecondary,
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            if (detailState.errorMessage != null) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(bottom = 8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Warning,
                        contentDescription = null,
                        tint = Color(0xFFC62828),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = detailState.errorMessage ?: "",
                        fontSize = 12.sp,
                        color = Color(0xFFC62828),
                        textAlign = TextAlign.Center
                    )
                }
            }

            Text(
                text = "Follow your prescribed schedule.\nMark Taken after taking your medication.",
                fontSize = 12.sp,
                color = AppTheme.colors.textSecondary,
                textAlign = TextAlign.Center,
                lineHeight = 17.sp,
            )

            Spacer(modifier = Modifier.height(24.dp))

            if (detailState.isUpdating) {
                CircularProgressIndicator(
                    color = Color(0xFFA855F7),
                    strokeWidth = 2.5.dp,
                    modifier = Modifier.size(32.dp)
                )
            } else {
                // Taken Button
                IosLiquidGlassButton(
                    text = "Taken",
                    onClick = {
                        val medNameStr = activeMed?.name ?: "Medication"
                        DiaWellNotificationHelper.stopAlarmSound(context)
                        if (medId > 0) {
                            NotificationManagerCompat.from(context).cancel(medId)
                            DiaWellNotificationHelper.cancelSnoozeAlarm(context, medId)
                            if (!isDailySchedule) {
                                DiaWellNotificationHelper.cancelMedicationAlarm(context, medId)
                            }
                            viewModel.updateStatus(
                                medicationId = medId,
                                newStatus = "Taken",
                                medicationName = medNameStr,
                                onSuccess = {
                                    DiaWellNotificationHelper.showGeneralNotification(
                                        context = context,
                                        title = "Dose Completed",
                                        message = "Great job taking $medNameStr on time!"
                                    )
                                    onTakenClick()
                                }
                            )
                        } else {
                            DiaWellNotificationHelper.showGeneralNotification(
                                context = context,
                                title = "Dose Completed",
                                message = "Great job taking $medNameStr on time!"
                            )
                            onTakenClick()
                        }
                    },
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Snooze Button
                IosLiquidGlassButton(
                    text = "Snooze - 5 minutes",
                    onClick = {
                        val medNameStr = activeMed?.name ?: "Medication"
                        val resolvedUserId = try {
                            SessionManager.init(context.applicationContext)
                            SessionManager.getInstance().getUserId() ?: -1
                        } catch (_: Exception) { -1 }

                        val effectiveMedId = if (medId > 0) medId else (activeMed?.id?.takeIf { it > 0 } ?: 1001)

                        DiaWellNotificationHelper.stopAlarmSound(context)
                        NotificationManagerCompat.from(context).cancel(effectiveMedId)
                        DiaWellNotificationHelper.snoozeMedicationAlarm(
                            context = context,
                            medId = effectiveMedId,
                            medName = medNameStr,
                            dose = medDose,
                            snoozeMinutes = 5,
                            userId = resolvedUserId,
                            isDaily = isDailySchedule
                        )
                        val newDbTime = MedicationStatusUpdater.computeSnoozeTimeStrings(5).first
                        DiaWellNotificationHelper.showGeneralNotification(
                            context = context,
                            title = "Medication Snoozed",
                            message = "Reminder snoozed for 5 minutes for $medNameStr."
                        )
                        Toast.makeText(context, "Snoozed for 5 minutes", Toast.LENGTH_SHORT).show()

                        if (medId > 0) {
                            viewModel.updateStatus(
                                medicationId = medId,
                                newStatus = "Snoozed",
                                snoozeMinutes = 5,
                                newReminderTime = newDbTime,
                                medicationName = medNameStr
                            )
                        }
                        onSnoozeClick()
                    },
                    gradientColors = listOf(Color(0xFF26A69A), Color(0xFF00897B)),
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Skip Button
                Text(
                    text = "Skip",
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFA855F7),
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable {
                            val medNameStr = activeMed?.name ?: "Medication"
                            DiaWellNotificationHelper.stopAlarmSound(context)
                            if (medId > 0) {
                                NotificationManagerCompat.from(context).cancel(medId)
                                DiaWellNotificationHelper.cancelSnoozeAlarm(context, medId)
                                if (!isDailySchedule) {
                                    DiaWellNotificationHelper.cancelMedicationAlarm(context, medId)
                                } else {
                                    val persisted = com.simats.diawell123.data.local.MedicationAlarmStorage.getReminder(context, medId)
                                    if (persisted != null && persisted.isActive) {
                                        DiaWellNotificationHelper.scheduleNextDailyMedicationAlarm(
                                            context = context,
                                            medId = medId,
                                            medName = medNameStr,
                                            dose = activeMed?.dose ?: persisted.dosage,
                                            hour = persisted.hour,
                                            minute = persisted.minute,
                                            userId = persisted.userId,
                                            userName = persisted.userName
                                        )
                                    }
                                }
                                viewModel.updateStatus(
                                    medicationId = medId,
                                    newStatus = "Skipped",
                                    medicationName = medNameStr,
                                    onSuccess = {
                                        DiaWellNotificationHelper.showGeneralNotification(
                                            context = context,
                                            title = "Dose Skipped",
                                            message = "Marked $medNameStr as skipped."
                                        )
                                        onSkipClick()
                                    }
                                )
                            } else {
                                onSkipClick()
                            }
                        }
                        .padding(horizontal = 12.dp, vertical = 6.dp),
                )

                if (medId > 0) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .clickable {
                                NotificationManagerCompat.from(context).cancel(medId)
                                DiaWellNotificationHelper.cancelMedicationAlarm(context, medId)
                                viewModel.deleteMedication(medId, onSuccess = onBackClick)
                            }
                            .padding(horizontal = 12.dp, vertical = 6.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Delete,
                            contentDescription = null,
                            tint = Color(0xFFD32F2F),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "Delete Reminder",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFFD32F2F),
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(100.dp))
        }
    }
}

@Preview(showBackground = true, showSystemUi = true)
@Composable
fun MedicationReminderScreenPreview() {
    Diawell123Theme {
        MedicationReminderScreen()
    }
}
