package com.simats.diawell123.ui.meds
import com.simats.diawell123.ui.theme.AppTheme

import android.widget.Toast
import androidx.activity.compose.BackHandler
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Checklist
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Medication
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Sanitizer
import androidx.compose.material.icons.rounded.Vaccines
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simats.diawell123.data.model.MedicationItem
import com.simats.diawell123.data.model.resolveMedEmoji
import com.simats.diawell123.ui.components.ElementPopUpContainer
import com.simats.diawell123.ui.components.ShimmerCardList
import com.simats.diawell123.ui.diet.StyledBackButton
import com.simats.diawell123.ui.home.IosLiquidGlassBottomNav
import com.simats.diawell123.ui.theme.Diawell123Theme

@Composable
fun MedicationsScreen(
    modifier: Modifier = Modifier,
    viewModel: MedsViewModel = viewModel(),
    onBackClick: () -> Unit = {},
    onAddMedicationClick: () -> Unit = {},
    onReminderClick: (MedicationItem) -> Unit = {},
    onHomeTabClick: () -> Unit = {},
    onDietTabClick: () -> Unit = {},
    onMedsTabClick: () -> Unit = {},
    onReportsTabClick: () -> Unit = {},
    onSettingsTabClick: () -> Unit = {},
) {
    var selectedTab by remember { mutableStateOf("Meds") }
    val uiState by viewModel.listState.collectAsState()
    val medsData = uiState.data
    val context = LocalContext.current

    var isSelectionMode by remember { mutableStateOf(false) }
    var selectedMedIds by remember { mutableStateOf<Set<Int>>(emptySet()) }
    var showDeleteConfirmDialog by remember { mutableStateOf(false) }

    BackHandler(enabled = isSelectionMode) {
        isSelectionMode = false
        selectedMedIds = emptySet()
    }

    LaunchedEffect(Unit) {
        if (medsData == null) {
            viewModel.loadMedications(isPullToRefresh = false)
        }
    }

    val lifecycleOwner = context as? LifecycleOwner
    DisposableEffect(lifecycleOwner) {
        val lifecycle = lifecycleOwner?.lifecycle
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                viewModel.loadMedications(isPullToRefresh = true)
            }
        }
        lifecycle?.addObserver(observer)
        onDispose {
            lifecycle?.removeObserver(observer)
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .statusBarsPadding(),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState()),
        ) {
            Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                Spacer(modifier = Modifier.height(16.dp))

                // Top Bar & Add Button (Pops Up)
                val topMedications = medsData?.medications ?: emptyList()
                ElementPopUpContainer(delayMillis = 0) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            StyledBackButton(
                                onBackClick = {
                                    if (isSelectionMode) {
                                        isSelectionMode = false
                                        selectedMedIds = emptySet()
                                    } else {
                                        onBackClick()
                                    }
                                }
                            )

                            Spacer(modifier = Modifier.width(12.dp))

                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = if (isSelectionMode) "${selectedMedIds.size} selected" else "Medications",
                                    fontSize = if (isSelectionMode) 19.sp else 24.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppTheme.colors.textPrimary,
                                    maxLines = 1,
                                )
                            }

                            if (topMedications.isNotEmpty()) {
                                if (isSelectionMode) {
                                    val allSelected = selectedMedIds.size == topMedications.size
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(AppTheme.colors.elevatedSurface)
                                            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(12.dp))
                                            .clickable {
                                                selectedMedIds = if (allSelected) {
                                                    emptySet()
                                                } else {
                                                    topMedications.map { it.id }.toSet()
                                                }
                                            }
                                            .padding(horizontal = 10.dp, vertical = 7.dp),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(
                                            text = if (allSelected) "Clear" else "All",
                                            fontSize = 11.5.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = AppTheme.colors.textPrimary,
                                        )
                                    }

                                    Spacer(modifier = Modifier.width(6.dp))

                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(
                                                if (selectedMedIds.isNotEmpty()) Color(0xFFEF4444).copy(alpha = 0.16f)
                                                else AppTheme.colors.elevatedSurface
                                            )
                                            .border(
                                                1.dp,
                                                if (selectedMedIds.isNotEmpty()) Color(0xFFEF4444) else AppTheme.colors.border,
                                                RoundedCornerShape(12.dp)
                                            )
                                            .clickable(enabled = selectedMedIds.isNotEmpty()) {
                                                showDeleteConfirmDialog = true
                                            }
                                            .padding(horizontal = 10.dp, vertical = 7.dp),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Icon(
                                                imageVector = Icons.Rounded.DeleteOutline,
                                                contentDescription = "Delete Selected",
                                                tint = if (selectedMedIds.isNotEmpty()) Color(0xFFEF4444) else AppTheme.colors.textMuted,
                                                modifier = Modifier.size(16.dp),
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text(
                                                text = "Delete",
                                                fontSize = 11.5.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (selectedMedIds.isNotEmpty()) Color(0xFFEF4444) else AppTheme.colors.textMuted,
                                            )
                                        }
                                    }

                                    Spacer(modifier = Modifier.width(6.dp))

                                    Box(
                                        modifier = Modifier
                                            .size(34.dp)
                                            .clip(CircleShape)
                                            .background(AppTheme.colors.elevatedSurface)
                                            .border(1.dp, AppTheme.colors.border, CircleShape)
                                            .clickable {
                                                isSelectionMode = false
                                                selectedMedIds = emptySet()
                                            },
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.Close,
                                            contentDescription = "Cancel Selection",
                                            tint = AppTheme.colors.textSecondary,
                                            modifier = Modifier.size(16.dp),
                                        )
                                    }
                                } else {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(
                                                if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF)
                                            )
                                            .border(1.dp, Color(0xFFA855F7).copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                                            .clickable {
                                                isSelectionMode = true
                                                selectedMedIds = emptySet()
                                            }
                                            .padding(horizontal = 10.dp, vertical = 7.dp),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Icon(
                                                imageVector = Icons.Rounded.Checklist,
                                                contentDescription = "Select Reminders",
                                                tint = Color(0xFFA855F7),
                                                modifier = Modifier.size(15.dp),
                                            )
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text(
                                                text = "Select",
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color(0xFFA855F7),
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        // Add Medication Bar Button
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF))
                                .border(1.dp, Color(0xFFA855F7), RoundedCornerShape(16.dp))
                                .clickable { onAddMedicationClick() }
                                .padding(14.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = "+ Add Med",
                                fontSize = 13.5.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFA855F7),
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Error message banner
                if (uiState.errorMessage != null && medsData == null) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(AppTheme.colors.errorBg)
                            .border(1.dp, AppTheme.colors.errorBorder, RoundedCornerShape(12.dp))
                            .clickable { viewModel.loadMedications(isPullToRefresh = true) }
                            .padding(12.dp),
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.weight(1f),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Warning,
                                    contentDescription = null,
                                    tint = AppTheme.colors.errorText,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = uiState.errorMessage ?: "",
                                    fontSize = 12.sp,
                                    color = AppTheme.colors.errorText,
                                )
                            }
                            Row(
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Retry",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppTheme.colors.errorText
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Icon(
                                    imageVector = Icons.Rounded.Refresh,
                                    contentDescription = null,
                                    tint = AppTheme.colors.errorText,
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                }

                // Adherence Quick Stats Card
                medsData?.stats?.let { stats ->
                    if (stats.total > 0) {
                        ElementPopUpContainer(delayMillis = 40) {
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
                                    horizontalArrangement = Arrangement.SpaceAround,
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(text = "${stats.total}", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = AppTheme.colors.textPrimary)
                                        Text(text = "Total Scheduled", fontSize = 11.sp, color = AppTheme.colors.textSecondary)
                                    }
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(text = "${stats.taken}", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF2E7D32))
                                        Text(text = "Taken", fontSize = 11.sp, color = AppTheme.colors.textSecondary)
                                    }
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(text = "${stats.adherencePercent}%", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFFA855F7))
                                        Text(text = "Adherence", fontSize = 11.sp, color = AppTheme.colors.textSecondary)
                                    }
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(14.dp))
                    }
                }

                // Loading Shimmer Skeleton
                if (uiState.isLoading && medsData == null) {
                    ShimmerCardList(count = 3, cardHeight = 76.dp)
                }

                // Medication Cards (Pop Up Staggered)
                val medications = medsData?.medications ?: emptyList()

                if (!uiState.isLoading && medications.isEmpty()) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(AppTheme.colors.cardBackground)
                            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(14.dp))
                            .padding(24.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(
                                modifier = Modifier
                                    .size(56.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFA855F7).copy(alpha = 0.15f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Medication,
                                    contentDescription = "Medications",
                                    tint = Color(0xFFA855F7),
                                    modifier = Modifier.size(28.dp),
                                )
                            }
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = "No medication reminders set",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppTheme.colors.textPrimary
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Tap '+ Add Med' above to add your daily tablets and configure schedules.",
                                fontSize = 12.sp,
                                color = AppTheme.colors.textSecondary,
                                textAlign = TextAlign.Center
                            )
                        }
                    }
                } else {
                    medications.forEachIndexed { index, item ->
                        val (resolvedColor, resolvedBg) = resolveMedsStatusColors(
                            status = item.status,
                            hexColor = item.statusColor,
                            hexBg = item.statusBg
                        )
                        val isItemSelected = selectedMedIds.contains(item.id)
                        ElementPopUpContainer(delayMillis = 80 * (index + 1)) {
                            MedicationScheduleCard(
                                time = item.reminderTime,
                                name = item.name,
                                dose = item.dose,
                                status = item.status,
                                statusColor = resolvedColor,
                                statusBg = resolvedBg,
                                dosageForm = item.dosageForm,
                                category = item.category.ifBlank { item.therapeuticClass },
                                primaryIngredient = item.primaryIngredient,
                                timing = item.timing,
                                scheduleTag = formatMedicationScheduleLabel(item.reminderDate, item.frequency),
                                isSelectionMode = isSelectionMode,
                                isSelected = isItemSelected,
                                onClick = {
                                    if (isSelectionMode) {
                                        selectedMedIds = if (isItemSelected) {
                                            selectedMedIds - item.id
                                        } else {
                                            selectedMedIds + item.id
                                        }
                                    } else {
                                        viewModel.setSelectedMedication(item)
                                        onReminderClick(item)
                                    }
                                },
                            )
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                Text(
                    text = "Always consult your physician before changing doses.\nNotifications keep your daily routine consistent.",
                    fontSize = 11.sp,
                    color = AppTheme.colors.textMuted,
                    textAlign = TextAlign.Center,
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(bottom = 100.dp),
                )
            }
        }

        if (showDeleteConfirmDialog) {
            val count = selectedMedIds.size
            AlertDialog(
                onDismissRequest = { showDeleteConfirmDialog = false },
                containerColor = AppTheme.colors.cardBackground,
                title = {
                    Text(
                        text = if (count == 1) "Delete Reminder?" else "Delete $count Reminders?",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppTheme.colors.textPrimary,
                    )
                },
                text = {
                    Text(
                        text = "Selected medication reminder(s) and their scheduled alarms will be permanently removed.",
                        fontSize = 13.sp,
                        color = AppTheme.colors.textSecondary,
                    )
                },
                confirmButton = {
                    TextButton(
                        onClick = {
                            val idsToDelete = selectedMedIds
                            showDeleteConfirmDialog = false
                            isSelectionMode = false
                            selectedMedIds = emptySet()
                            viewModel.deleteSelectedMedications(
                                context = context,
                                medicationIds = idsToDelete,
                                onComplete = { deleted, failed ->
                                    val msg = if (failed == 0) {
                                        "Deleted $deleted reminder(s)"
                                    } else {
                                        "Deleted $deleted reminder(s), $failed failed"
                                    }
                                    Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
                                }
                            )
                        }
                    ) {
                        Text("Delete", color = Color(0xFFEF4444), fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showDeleteConfirmDialog = false }) {
                        Text("Cancel", color = AppTheme.colors.textSecondary)
                    }
                },
            )
        }
    }
}

@Composable
fun MedicationScheduleCard(
    time: String,
    name: String,
    dose: String,
    status: String,
    statusColor: Color,
    statusBg: Color,
    dosageForm: String = "Tablet",
    category: String = "",
    primaryIngredient: String = "",
    timing: String = "",
    scheduleTag: String = "",
    isSelectionMode: Boolean = false,
    isSelected: Boolean = false,
    onClick: () -> Unit = {},
) {
    val iconVector = when {
        dosageForm.contains("inject", ignoreCase = true) || name.contains("insulin", ignoreCase = true) -> Icons.Rounded.Vaccines
        dosageForm.contains("inhal", ignoreCase = true) -> Icons.Rounded.Air
        dosageForm.contains("syrup", ignoreCase = true) || dosageForm.contains("liquid", ignoreCase = true) -> Icons.Rounded.WaterDrop
        dosageForm.contains("cream", ignoreCase = true) || dosageForm.contains("gel", ignoreCase = true) -> Icons.Rounded.Sanitizer
        else -> Icons.Rounded.Medication
    }

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(
                if (isSelectionMode && isSelected) Color(0xFFA855F7).copy(alpha = 0.12f)
                else AppTheme.colors.cardBackground
            )
            .border(
                width = if (isSelectionMode && isSelected) 1.5.dp else 1.dp,
                color = if (isSelectionMode && isSelected) Color(0xFFA855F7) else AppTheme.colors.border,
                shape = RoundedCornerShape(20.dp)
            )
            .clickable { onClick() }
            .padding(18.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                modifier = Modifier.weight(1f).padding(end = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (isSelectionMode) {
                    Icon(
                        imageVector = if (isSelected) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                        contentDescription = if (isSelected) "Selected" else "Not selected",
                        tint = if (isSelected) Color(0xFFA855F7) else AppTheme.colors.textMuted,
                        modifier = Modifier.size(24.dp),
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                }
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFA855F7).copy(alpha = 0.15f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = iconVector,
                        contentDescription = dosageForm,
                        tint = Color(0xFFA855F7),
                        modifier = Modifier.size(22.dp),
                    )
                }
                Spacer(modifier = Modifier.width(14.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = time,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFA855F7),
                        )
                        val meta = listOf(timing, scheduleTag)
                            .filter { it.isNotBlank() }
                            .joinToString(" • ")
                        if (meta.isNotBlank()) {
                            Text(
                                text = " • $meta",
                                fontSize = 11.sp,
                                color = AppTheme.colors.textMuted,
                            )
                        }
                    }
                    Text(
                        text = name,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppTheme.colors.textPrimary,
                        softWrap = true,
                        lineHeight = 18.sp,
                    )
                    Text(
                        text = dose,
                        fontSize = 12.sp,
                        color = AppTheme.colors.textSecondary,
                        softWrap = true,
                    )
                    if (primaryIngredient.isNotBlank() || category.isNotBlank()) {
                        val subInfo = listOf(
                            if (primaryIngredient.isNotBlank()) "Active: $primaryIngredient" else "",
                            category
                        ).filter { it.isNotBlank() }.joinToString(" • ")
                        Text(
                            text = subInfo,
                            fontSize = 10.5.sp,
                            color = Color(0xFF7E22CE),
                            softWrap = true,
                        )
                    }
                }
            }

            val badgeBg = if (AppTheme.colors.isDark) statusColor.copy(alpha = 0.22f) else statusBg
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(20.dp))
                    .background(badgeBg)
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            ) {
                Text(
                    text = formatMedsStatusLabel(status),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = statusColor,
                )
            }
        }
    }
}

fun formatMedicationScheduleLabel(rawDate: String?, frequency: String?): String {
    if (frequency?.trim().equals("Daily", ignoreCase = true) ||
        rawDate?.trim().equals("Daily", ignoreCase = true)
    ) {
        return "Daily"
    }
    val dateStr = rawDate?.trim().orEmpty()
    if (dateStr.isBlank()) return "Single Alarm"

    val todayStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault())
        .format(java.util.Date())
    val tomorrowCal = java.util.Calendar.getInstance().apply { add(java.util.Calendar.DAY_OF_YEAR, 1) }
    val tomorrowStr = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault())
        .format(tomorrowCal.time)

    return when (dateStr) {
        todayStr -> "Today"
        tomorrowStr -> "Tomorrow"
        else -> {
            try {
                val parsed = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.getDefault()).parse(dateStr)
                if (parsed != null) {
                    java.text.SimpleDateFormat("d MMM", java.util.Locale.getDefault()).format(parsed)
                } else {
                    dateStr
                }
            } catch (_: Exception) {
                dateStr
            }
        }
    }
}

fun formatMedsStatusLabel(status: String): String {
    return when (status.trim().lowercase()) {
        "taken" -> "Taken"
        "snoozed" -> "Snoozed"
        "skipped" -> "Skipped"
        "missed" -> "Missed"
        else -> "Upcoming"
    }
}

@Composable
fun resolveMedsStatusColors(
    status: String,
    hexColor: String? = null,
    hexBg: String? = null
): Pair<Color, Color> {
    val colors = AppTheme.colors
    return when (status.trim().lowercase()) {
        "taken" -> colors.successText to colors.successBg
        "snoozed" -> colors.infoText to colors.infoBg
        "skipped", "missed" -> colors.errorText to colors.errorBg
        "upcoming" -> colors.primaryAccent to if (colors.isDark) colors.elevatedSurface else Color(0xFFF5F3FF)
        else -> parseMedsHexColor(hexColor, colors.primaryAccent) to parseMedsHexColor(
            hexBg,
            if (colors.isDark) colors.elevatedSurface else Color(0xFFF5F3FF)
        )
    }
}

fun parseMedsHexColor(hexString: String?, fallback: Color): Color {
    if (hexString.isNullOrBlank()) return fallback
    return try {
        val clean = hexString.removePrefix("#").trim()
        val colorInt = clean.toLong(16)
        if (clean.length == 6) {
            Color(0xFF000000 or colorInt)
        } else if (clean.length == 8) {
            Color(colorInt)
        } else {
            fallback
        }
    } catch (_: Exception) {
        fallback
    }
}

@Preview(showBackground = true, showSystemUi = true)
@Composable
fun MedicationsScreenPreview() {
    Diawell123Theme {
        MedicationsScreen()
    }
}
