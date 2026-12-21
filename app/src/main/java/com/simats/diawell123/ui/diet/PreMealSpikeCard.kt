package com.simats.diawell123.ui.diet

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.DirectionsWalk
import androidx.compose.material.icons.rounded.Restaurant
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.simats.diawell123.data.model.PreMealSimulationResult
import com.simats.diawell123.data.model.PreMealVisionResponse
import com.simats.diawell123.ui.theme.AppTheme

@Composable
fun PreMealSpikeCard(
    vision: PreMealVisionResponse,
    simulation: PreMealSimulationResult,
    onLogThisMeal: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val riskTier = simulation.riskTier ?: "Moderate Spike"
    val badgeColor = when (riskTier) {
        "Controlled" -> Color(0xFF10B981)
        "High Spike Alert" -> Color(0xFFE11D48)
        else -> Color(0xFFF59E0B)
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(AppTheme.colors.cardBackground)
            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(20.dp))
            .padding(16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = vision.foodItems ?: "Scanned Meal",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppTheme.colors.textPrimary,
                )
                Text(
                    text = "Net Carbs: ${vision.netCarbsG ?: 0f} g • ${vision.calories ?: 0f} kcal",
                    fontSize = 12.sp,
                    color = AppTheme.colors.textSecondary,
                )
            }
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(999.dp))
                    .background(badgeColor.copy(alpha = 0.15f))
                    .padding(horizontal = 10.dp, vertical = 4.dp),
            ) {
                Text(
                    text = riskTier,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = badgeColor,
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Eat As-Is Peak vs Balanced Peak After Walking
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Column(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFFE11D48).copy(alpha = 0.08f))
                    .padding(12.dp),
            ) {
                Text(
                    text = "Projected Peak (No Walk)",
                    fontSize = 11.sp,
                    color = AppTheme.colors.textSecondary,
                )
                Text(
                    text = "${simulation.projectedPeakAsIs ?: 0f} mg/dL",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFE11D48),
                )
            }
            Column(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFF10B981).copy(alpha = 0.08f))
                    .padding(12.dp),
            ) {
                Text(
                    text = "Balanced Peak (${simulation.requiredWalkMins ?: 0}m Walk)",
                    fontSize = 11.sp,
                    color = AppTheme.colors.textSecondary,
                )
                Text(
                    text = "${simulation.projectedPeakAfterWalk ?: 0f} mg/dL",
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF10B981),
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Walk-to-Balance Callout
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(Color(0xFF7C3AED).copy(alpha = 0.10f))
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Rounded.DirectionsWalk,
                contentDescription = null,
                tint = Color(0xFF7C3AED),
                modifier = Modifier.size(22.dp),
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = simulation.walkBalanceAdvice ?: "",
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                color = AppTheme.colors.textPrimary,
            )
        }

        if (!vision.desiPlateSwap.isNullOrBlank()) {
            Spacer(modifier = Modifier.height(10.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(AppTheme.colors.elevatedSurface)
                    .padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    imageVector = Icons.Rounded.Restaurant,
                    contentDescription = null,
                    tint = Color(0xFFF59E0B),
                    modifier = Modifier.size(18.dp),
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Smart Plate Tip: ${vision.desiPlateSwap}",
                    fontSize = 12.sp,
                    color = AppTheme.colors.textSecondary,
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Button(
            onClick = onLogThisMeal,
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7C3AED)),
        ) {
            Text(
                text = "Log This Meal",
                fontWeight = FontWeight.Bold,
                color = Color.White,
            )
        }
    }
}
