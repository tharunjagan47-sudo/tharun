package com.simats.diawell123.ui.meds
import com.simats.diawell123.ui.theme.AppTheme
import com.simats.diawell123.util.DiaWellNotificationHelper

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Inventory2
import androidx.compose.material.icons.rounded.Medication
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.RecordVoiceOver
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Science
import androidx.compose.material.icons.rounded.Store
import androidx.compose.material.icons.rounded.Vaccines
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simats.diawell123.data.local.SessionManager
import com.simats.diawell123.data.model.resolveMedEmoji
import com.simats.diawell123.ui.components.buttonGradientShimmer
import com.simats.diawell123.ui.diet.StyledBackButton
import com.simats.diawell123.ui.theme.Diawell123Theme
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SetMedicationReminderScreen(
    modifier: Modifier = Modifier,
    medicationName: String = "Metformin",
    medicationDose: String = "500 mg • 1 Tablet",
    viewModel: MedsViewModel = viewModel(),
    onBackClick: () -> Unit = {},
    onSaveReminderClick: () -> Unit = {},
) {
    val context = LocalContext.current
    val reminderState by viewModel.setReminderState.collectAsState()
    val listState by viewModel.listState.collectAsState()

    LaunchedEffect(Unit) {
        DiaWellNotificationHelper.checkAndPromptExactAlarmPermission(context)
    }

    val dateFormatter = remember { SimpleDateFormat("d MMM yyyy", Locale.getDefault()) }
    val todayDateText = remember { dateFormatter.format(Date()) }
    val tomorrowDateText = remember {
        val cal = Calendar.getInstance().apply { add(Calendar.DAY_OF_YEAR, 1) }
        dateFormatter.format(cal.time)
    }

    var isDailySchedule by remember(reminderState.selectedFrequency) {
        mutableStateOf(reminderState.selectedFrequency.equals("Daily", ignoreCase = true) || reminderState.selectedFrequency.isBlank())
    }
    var reminderDateText by remember { mutableStateOf(todayDateText) }
    var selectedTime by remember(reminderState.selectedTime) {
        mutableStateOf(reminderState.selectedTime.ifBlank { "8:00 PM" })
    }
    var selectedTiming by remember(reminderState.selectedTiming) {
        mutableStateOf(reminderState.selectedTiming.ifBlank { "After Meal" })
    }
    var notes by remember {
        mutableStateOf("Take with a glass of water.")
    }

    var showDatePickerDialog by remember { mutableStateOf(value = false) }
    var showSuccessBanner by remember { mutableStateOf(value = false) }

    val activeName = reminderState.medicationName.ifBlank { medicationName }
    val activeDose = reminderState.medicationDose.ifBlank { medicationDose }

    val sessionManager = remember {
        try { SessionManager.getInstance() }
        catch (_: Exception) { SessionManager.init(context) }
    }
    var voiceAnnouncementsEnabled by remember {
        mutableStateOf(sessionManager.isVoiceAnnouncementsEnabled())
    }

    // Interactive schedule calculator returning (triggerAtMillis, hourOfDay, minuteOfHour)
    fun calculateScheduledAlarm(dateStr: String, timeStr: String, daily: Boolean): Triple<Long, Int, Int> {
        val cal = Calendar.getInstance()
        var parsedHour = 20
        var parsedMinute = 0
        try {
            if (!daily) {
                val dateParser = SimpleDateFormat("d MMM yyyy", Locale.getDefault())
                val parsedDate = dateParser.parse(dateStr)
                if (parsedDate != null) {
                    val dateCal = Calendar.getInstance().apply { time = parsedDate }
                    cal.set(Calendar.YEAR, dateCal.get(Calendar.YEAR))
                    cal.set(Calendar.MONTH, dateCal.get(Calendar.MONTH))
                    cal.set(Calendar.DAY_OF_MONTH, dateCal.get(Calendar.DAY_OF_MONTH))
                }
            }

            val timeParser = SimpleDateFormat("h:mm a", Locale.getDefault())
            val parsedTime = timeParser.parse(timeStr)
            if (parsedTime != null) {
                val timeCal = Calendar.getInstance().apply { time = parsedTime }
                parsedHour = timeCal.get(Calendar.HOUR_OF_DAY)
                parsedMinute = timeCal.get(Calendar.MINUTE)
                cal.set(Calendar.HOUR_OF_DAY, parsedHour)
                cal.set(Calendar.MINUTE, parsedMinute)
                cal.set(Calendar.SECOND, 0)
                cal.set(Calendar.MILLISECOND, 0)
            }
        } catch (_: Exception) {}

        val minValidTime = System.currentTimeMillis() + 5000L
        if (cal.timeInMillis <= minValidTime) {
            cal.add(Calendar.DAY_OF_YEAR, 1)
        }
        return Triple(cal.timeInMillis, parsedHour, parsedMinute)
    }

    fun openFutureCalendarPicker() {
        val cal = Calendar.getInstance()
        try {
            val parsed = dateFormatter.parse(reminderDateText)
            if (parsed != null && parsed.time >= cal.timeInMillis - 86_400_000L) {
                cal.time = parsed
            }
        } catch (_: Exception) {}

        DatePickerDialog(
            context,
            { _, year, month, dayOfMonth ->
                val picked = Calendar.getInstance().apply { set(year, month, dayOfMonth) }
                isDailySchedule = false
                reminderDateText = dateFormatter.format(picked.time)
            },
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH),
            cal.get(Calendar.DAY_OF_MONTH)
        ).apply {
            // Only allow Today onwards (Yesterday / past dates disabled)
            datePicker.minDate = System.currentTimeMillis() - 1000L
        }.show()
    }

    fun showCustomTimePicker() {
        val (initHour, initMinute) = try {
            val format = SimpleDateFormat("h:mm a", Locale.getDefault())
            val date = format.parse(selectedTime)
            val cal = Calendar.getInstance()
            if (date != null) cal.time = date
            Pair(cal.get(Calendar.HOUR_OF_DAY), cal.get(Calendar.MINUTE))
        } catch (_: Exception) {
            Pair(20, 0)
        }

        TimePickerDialog(
            context,
            { _, hourOfDay, minute ->
                val cal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, hourOfDay)
                    set(Calendar.MINUTE, minute)
                }
                selectedTime = SimpleDateFormat("h:mm a", Locale.getDefault()).format(cal.time)
            },
            initHour,
            initMinute,
            false // 12-hour AM/PM dialog
        ).show()
    }

    LaunchedEffect(showSuccessBanner) {
        if (showSuccessBanner) {
            delay(1000)
            showSuccessBanner = false
            onSaveReminderClick()
        }
    }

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
            horizontalAlignment = Alignment.Start,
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
                    text = "Set Reminder",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            // 1-Second Success Confirmation Banner
            AnimatedVisibility(
                visible = showSuccessBanner,
                enter = slideInVertically() + fadeIn(),
                exit = slideOutVertically() + fadeOut(),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(AppTheme.colors.successBg)
                        .border(1.5.dp, AppTheme.colors.successBorder, RoundedCornerShape(14.dp))
                        .padding(14.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = null,
                            tint = AppTheme.colors.successText,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column {
                            Text(
                                text = "Medication Reminder Set Successfully!",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppTheme.colors.successText,
                            )
                            Text(
                                text = if (isDailySchedule) {
                                    "Daily alarm active for $activeName at $selectedTime ($selectedTiming)."
                                } else {
                                    "Single alarm set for $activeName on $reminderDateText at $selectedTime ($selectedTiming)."
                                },
                                fontSize = 11.sp,
                                color = AppTheme.colors.successText,
                            )
                        }
                    }
                }
            }

            // Error message if any
            if (reminderState.errorMessage != null) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(AppTheme.colors.errorBg)
                        .border(1.dp, AppTheme.colors.errorBorder, RoundedCornerShape(12.dp))
                        .padding(12.dp),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Warning,
                            contentDescription = null,
                            tint = AppTheme.colors.errorText,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = reminderState.errorMessage ?: "",
                            fontSize = 12.sp,
                            color = AppTheme.colors.errorText
                        )
                    }
                }
            }

            // Enriched Selected Tablet Details Card (From CSV Dataset)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(AppTheme.colors.elevatedSurface)
                    .border(1.dp, AppTheme.colors.border, RoundedCornerShape(16.dp))
                    .padding(16.dp),
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        val iconVector = when {
                            reminderState.dosageForm.contains("inject", ignoreCase = true) || activeName.contains("insulin", ignoreCase = true) -> Icons.Rounded.Vaccines
                            reminderState.dosageForm.contains("inhal", ignoreCase = true) -> Icons.Rounded.Air
                            reminderState.dosageForm.contains("syrup", ignoreCase = true) -> Icons.Rounded.WaterDrop
                            else -> Icons.Rounded.Medication
                        }
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(Color(0xFFA855F7).copy(alpha = 0.15f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = resolveMedEmoji(reminderState.dosageForm, activeName),
                                fontSize = 24.sp
                            )
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "SELECTED MEDICINE",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFA855F7),
                                )
                                if (reminderState.therapeuticClass.isNotBlank()) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(if (AppTheme.colors.isDark) AppTheme.colors.cardBackground else Color.White.copy(alpha = 0.8f))
                                            .padding(horizontal = 6.dp, vertical = 2.dp),
                                    ) {
                                        Text(
                                            text = reminderState.therapeuticClass,
                                            fontSize = 9.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color(0xFFA855F7),
                                        )
                                    }
                                }
                            }
                            Text(
                                text = activeName,
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppTheme.colors.textPrimary,
                            )
                            Text(
                                text = activeDose,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (AppTheme.colors.isDark) Color(0xFFF0ABFC) else Color(0xFF7E22CE),
                            )
                        }
                    }

                    // Enriched Information Section from Dataset
                    if (reminderState.primaryIngredient.isNotBlank() || reminderState.manufacturer.isNotBlank() || reminderState.priceInr.isNotBlank()) {
                        Spacer(modifier = Modifier.height(10.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (AppTheme.colors.isDark) AppTheme.colors.cardBackground else Color.White.copy(alpha = 0.7f))
                                .padding(10.dp),
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                if (reminderState.primaryIngredient.isNotBlank()) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Science, null, tint = Color(0xFF2E7D32), modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Active Ingredient: ${reminderState.primaryIngredient}",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFF2E7D32),
                                        )
                                    }
                                }
                                if (reminderState.manufacturer.isNotBlank()) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Store, null, tint = AppTheme.colors.textSecondary, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Manufacturer: ${reminderState.manufacturer}",
                                            fontSize = 10.5.sp,
                                            color = AppTheme.colors.textSecondary,
                                        )
                                    }
                                }
                                if (reminderState.packaging.isNotBlank() || reminderState.priceInr.isNotBlank()) {
                                    val packPrice = listOf(reminderState.packaging, reminderState.priceInr)
                                        .filter { it.isNotBlank() }
                                        .joinToString(" • MRP: ")
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Rounded.Inventory2, null, tint = AppTheme.colors.textSecondary, modifier = Modifier.size(14.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Packaging: $packPrice",
                                            fontSize = 10.5.sp,
                                            color = AppTheme.colors.textSecondary,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Reminder Date & Schedule Section (Daily / Today / Tomorrow — no Yesterday)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "Reminder Date",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = if (isDailySchedule) Icons.Rounded.Repeat else Icons.Rounded.Notifications,
                        contentDescription = null,
                        tint = Color(0xFFA855F7),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = if (isDailySchedule) "Daily Repeating" else "Single Alarm",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFFA855F7),
                    )
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(AppTheme.colors.cardBackground)
                    .border(1.dp, AppTheme.colors.border, RoundedCornerShape(12.dp))
                    .clickable { showDatePickerDialog = true }
                    .padding(horizontal = 14.dp, vertical = 12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .padding(end = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.CalendarToday,
                            contentDescription = null,
                            tint = Color(0xFFA855F7),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = if (isDailySchedule) "Daily (Every Day)" else reminderDateText,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppTheme.colors.textPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }

                    Text(
                        text = "Change Date ›",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFA855F7),
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Quick Schedule Pills: Daily | Today | Tomorrow
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                val scheduleChips = listOf(
                    Triple("Daily", isDailySchedule, {
                        isDailySchedule = true
                        reminderDateText = todayDateText
                    }),
                    Triple("Today", !isDailySchedule && reminderDateText == todayDateText, {
                        isDailySchedule = false
                        reminderDateText = todayDateText
                    }),
                    Triple("Tomorrow", !isDailySchedule && reminderDateText == tomorrowDateText, {
                        isDailySchedule = false
                        reminderDateText = tomorrowDateText
                    }),
                )

                scheduleChips.forEach { (label, selected, onSelect) ->
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(20.dp))
                            .background(
                                if (selected) {
                                    if (AppTheme.colors.isDark) Color(0xFF3B0764).copy(alpha = 0.4f)
                                    else Color(0xFFF5F3FF)
                                } else {
                                    AppTheme.colors.secondaryBackground
                                }
                            )
                            .border(
                                width = if (selected) 1.5.dp else 1.dp,
                                color = if (selected) Color(0xFFA855F7) else AppTheme.colors.border,
                                shape = RoundedCornerShape(20.dp),
                            )
                            .clickable { onSelect() }
                            .padding(horizontal = 10.dp, vertical = 8.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = label,
                            fontSize = 12.sp,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                            color = if (selected) Color(0xFFA855F7) else AppTheme.colors.textSecondary,
                            maxLines = 1,
                            softWrap = false,
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Flexible Time Selector Section
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "Reminder Time",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                )

                Text(
                    text = "Tap to pick any time",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color(0xFFA855F7),
                )
            }

            Spacer(modifier = Modifier.height(6.dp))

            // Interactive Time Picker Bar (Opens Flexible Clock Dialog)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(AppTheme.colors.cardBackground)
                    .border(1.2.dp, Color(0xFFA855F7).copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                    .clickable { showCustomTimePicker() }
                    .padding(horizontal = 14.dp, vertical = 12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Schedule,
                            contentDescription = null,
                            tint = Color(0xFFA855F7),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = selectedTime,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (AppTheme.colors.isDark) Color(0xFFF0ABFC) else Color(0xFF7E22CE),
                        )
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(AppTheme.colors.elevatedSurface)
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "Set Custom Time",
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFA855F7),
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Icon(
                                imageVector = Icons.Rounded.Edit,
                                contentDescription = null,
                                tint = Color(0xFFA855F7),
                                modifier = Modifier.size(12.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // Quick Preset Times + Custom Time Chips
            val defaultPresets = listOf("8:00 AM", "1:00 PM", "8:00 PM", "10:00 PM")
            val presetList = if (defaultPresets.any { it.equals(selectedTime.trim(), ignoreCase = true) }) {
                defaultPresets
            } else {
                listOf(selectedTime) + defaultPresets
            }

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                presetList.forEach { time ->
                    val isSelected = selectedTime.equals(time, ignoreCase = true)
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(20.dp))
                            .background(if (isSelected) (if (AppTheme.colors.isDark) Color(0xFF3B0764).copy(alpha = 0.4f) else Color(0xFFF5F3FF)) else AppTheme.colors.secondaryBackground)
                            .border(
                                width = if (isSelected) 1.5.dp else 1.dp,
                                color = if (isSelected) Color(0xFFA855F7) else AppTheme.colors.border,
                                shape = RoundedCornerShape(20.dp),
                            )
                            .clickable { selectedTime = time }
                            .padding(horizontal = 14.dp, vertical = 8.dp),
                    ) {
                        Text(
                            text = time,
                            fontSize = 12.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                            color = if (isSelected) Color(0xFFA855F7) else AppTheme.colors.textSecondary,
                        )
                    }
                }

                // Extra "Other Time..." chip to trigger picker
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(20.dp))
                        .background(Color(0xFFF0F4FF))
                        .border(
                            width = 1.dp,
                            color = Color(0xFF5363FF),
                            shape = RoundedCornerShape(20.dp),
                        )
                        .clickable { showCustomTimePicker() }
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                ) {
                    Text(
                        text = "+ More Times...",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFF303F9F),
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Meal Timing Relation
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Meal Schedule Timing",
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                )
                if (reminderState.selectedTiming.isNotBlank()) {
                    Text(
                        text = "Suggested: ${reminderState.selectedTiming}",
                        fontSize = 10.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = Color(0xFFA855F7),
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                listOf("Before Meal", "After Meal", "With Meal", "With Food", "At Bedtime", "Empty Stomach").forEach { timing ->
                    val isSelected = selectedTiming.equals(timing, ignoreCase = true)
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(20.dp))
                            .background(if (isSelected) (if (AppTheme.colors.isDark) Color(0xFF3B0764).copy(alpha = 0.4f) else Color(0xFFF5F3FF)) else AppTheme.colors.secondaryBackground)
                            .border(
                                width = 1.dp,
                                color = if (isSelected) Color(0xFFA855F7) else AppTheme.colors.border,
                                shape = RoundedCornerShape(20.dp),
                            )
                            .clickable { selectedTiming = timing }
                            .padding(horizontal = 14.dp, vertical = 8.dp),
                    ) {
                        Text(
                            text = timing,
                            fontSize = 12.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                            color = if (isSelected) Color(0xFFA855F7) else AppTheme.colors.textSecondary,
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Instructions / Notes
            Text(
                text = "Instructions & Notes (optional)",
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = AppTheme.colors.textPrimary,
            )

            Spacer(modifier = Modifier.height(6.dp))

            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it },
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = AppTheme.colors.textPrimary,
                    unfocusedTextColor = AppTheme.colors.textPrimary,
                    focusedContainerColor = AppTheme.colors.inputBackground,
                    unfocusedContainerColor = AppTheme.colors.inputBackground,
                    focusedBorderColor = Color(0xFFA855F7),
                    unfocusedBorderColor = AppTheme.colors.inputBorder,
                ),
                modifier = Modifier.fillMaxWidth(),
            )

            Spacer(modifier = Modifier.height(20.dp))

            // Voice Reminder Announcement Toggle Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(AppTheme.colors.cardBackground)
                    .border(1.dp, AppTheme.colors.border, RoundedCornerShape(14.dp))
                    .padding(14.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(if (AppTheme.colors.isDark) Color(0xFF2E1C55) else Color(0xFFF3E8FF)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.RecordVoiceOver,
                                contentDescription = null,
                                tint = Color(0xFFA855F7),
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "Voice Reminder Announcements",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppTheme.colors.textPrimary,
                            )
                            Text(
                                text = "Speaks patient name and medicine when the alarm rings.",
                                fontSize = 11.sp,
                                color = AppTheme.colors.textSecondary,
                            )
                        }
                    }

                    Switch(
                        checked = voiceAnnouncementsEnabled,
                        onCheckedChange = {
                            voiceAnnouncementsEnabled = it
                            sessionManager.setVoiceAnnouncementsEnabled(it)
                        },
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color.White,
                            checkedTrackColor = Color(0xFFA855F7),
                            uncheckedThumbColor = AppTheme.colors.textMuted,
                            uncheckedTrackColor = AppTheme.colors.border,
                        ),
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Save Reminder Button
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 52.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(
                        brush = Brush.horizontalGradient(
                            colors = listOf(Color(0xFF1E1B4B), Color(0xFF7E22CE), Color(0xFFA855F7), Color(0xFFF0ABFC)),
                        ),
                    )
                    .buttonGradientShimmer()
                    .clickable(enabled = !reminderState.isSaving) {
                        val effectiveDateText = if (isDailySchedule) todayDateText else reminderDateText
                        val frequencyValue = if (isDailySchedule) "Daily" else "Once"

                        viewModel.updateReminderDate(effectiveDateText)
                        viewModel.updateReminderTime(selectedTime)
                        viewModel.updateReminderTiming(selectedTiming)
                        viewModel.updateReminderFrequency(frequencyValue)
                        viewModel.updateReminderNotes(notes)

                        val (triggerMillis, alarmHour, alarmMinute) = calculateScheduledAlarm(
                            dateStr = effectiveDateText,
                            timeStr = selectedTime,
                            daily = isDailySchedule
                        )
                        val resolvedUserId = try {
                            SessionManager.init(context.applicationContext)
                            SessionManager.getInstance().getUserId() ?: -1
                        } catch (_: Exception) { -1 }

                        val resolvedUserName = try {
                            sessionManager.getFullName()?.takeIf { it.isNotBlank() } ?: ""
                        } catch (_: Exception) { "" }

                        // Save to backend first so AlarmManager uses the exact MySQL medication ID
                        viewModel.saveMedicationReminder(onSuccess = { savedMed ->
                            val realMedId = if (savedMed.id > 0) {
                                savedMed.id
                            } else {
                                (activeName.trim().lowercase().hashCode() and 0x7FFFFFFF) % 10000 + 1000
                            }
                            val medLabel = savedMed.name.ifBlank { activeName }
                            val doseLabel = savedMed.dose.ifBlank { activeDose }

                            DiaWellNotificationHelper.scheduleExactMedicationAlarm(
                                context = context,
                                medId = realMedId,
                                medName = medLabel,
                                dose = doseLabel,
                                triggerAtMillis = triggerMillis,
                                userId = resolvedUserId,
                                isDaily = isDailySchedule,
                                alarmHour = alarmHour,
                                alarmMinute = alarmMinute,
                                userName = resolvedUserName
                            )

                            DiaWellNotificationHelper.showGeneralNotification(
                                context = context,
                                title = "Medication Reminder Scheduled",
                                message = if (isDailySchedule) {
                                    "Daily alarm set for $medLabel ($doseLabel) at $selectedTime."
                                } else {
                                    "Single alarm set for $medLabel ($doseLabel) on $effectiveDateText at $selectedTime."
                                },
                                notifId = realMedId
                            )

                            showSuccessBanner = true
                        })
                    }
                    .padding(vertical = 12.dp, horizontal = 16.dp),
                contentAlignment = Alignment.Center,
            ) {
                if (reminderState.isSaving) {
                    CircularProgressIndicator(
                        color = Color.White,
                        strokeWidth = 2.dp,
                        modifier = Modifier.size(24.dp)
                    )
                } else {
                    Text(
                        text = "Save Reminder",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                }
            }

            Spacer(modifier = Modifier.height(100.dp))
        }

        // Medication Schedule Date Picker Modal Dialog (Daily / Today / Tomorrow)
        if (showDatePickerDialog) {
            MedicationDatePickerDialog(
                isDailySelected = isDailySchedule,
                selectedDateText = reminderDateText,
                onSelectDaily = {
                    isDailySchedule = true
                    reminderDateText = todayDateText
                },
                onSelectToday = {
                    isDailySchedule = false
                    reminderDateText = todayDateText
                },
                onSelectTomorrow = {
                    isDailySchedule = false
                    reminderDateText = tomorrowDateText
                },
                onPickFutureDate = {
                    openFutureCalendarPicker()
                },
                onDismissRequest = { showDatePickerDialog = false },
            )
        }
    }
}

@Composable
fun MedicationDatePickerDialog(
    isDailySelected: Boolean,
    selectedDateText: String,
    onSelectDaily: () -> Unit,
    onSelectToday: () -> Unit,
    onSelectTomorrow: () -> Unit,
    onPickFutureDate: () -> Unit,
    onDismissRequest: () -> Unit,
) {
    Dialog(onDismissRequest = onDismissRequest) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(AppTheme.colors.cardBackground)
                .border(1.dp, AppTheme.colors.border, RoundedCornerShape(20.dp))
                .padding(20.dp),
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "Select Reminder Schedule",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (isDailySelected) {
                        "Currently set to Daily (Every Day)"
                    } else {
                        "Single alarm on $selectedDateText"
                    },
                    fontSize = 12.sp,
                    color = AppTheme.colors.textSecondary,
                )

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    val options = listOf(
                        "Daily" to onSelectDaily,
                        "Today" to onSelectToday,
                        "Tomorrow" to onSelectTomorrow,
                    )
                    options.forEach { (label, action) ->
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(
                                    if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface
                                    else Color(0xFFF5F3FF)
                                )
                                .border(1.dp, Color(0xFFA855F7).copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                                .clickable {
                                    action()
                                    onDismissRequest()
                                }
                                .padding(horizontal = 8.dp, vertical = 10.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = label,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (AppTheme.colors.isDark) Color(0xFFF0ABFC) else Color(0xFF7E22CE),
                                maxLines = 1,
                                softWrap = false,
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(AppTheme.colors.elevatedSurface)
                        .border(1.dp, AppTheme.colors.border, RoundedCornerShape(10.dp))
                        .clickable {
                            onDismissRequest()
                            onPickFutureDate()
                        }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.CalendarToday,
                            contentDescription = null,
                            tint = Color(0xFFA855F7),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "Pick Specific Future Date",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = AppTheme.colors.textPrimary,
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(AppTheme.colors.secondaryBackground)
                        .clickable { onDismissRequest() }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = "Close",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AppTheme.colors.textSecondary,
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true, showSystemUi = true)
@Composable
fun SetMedicationReminderScreenPreview() {
    Diawell123Theme {
        SetMedicationReminderScreen()
    }
}
