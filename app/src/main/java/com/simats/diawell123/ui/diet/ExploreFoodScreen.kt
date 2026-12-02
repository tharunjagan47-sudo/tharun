package com.simats.diawell123.ui.diet
import com.simats.diawell123.ui.theme.AppTheme

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Lightbulb
import androidx.compose.material.icons.rounded.Restaurant
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import android.widget.Toast
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simats.diawell123.data.model.RecommendedFoodItem
import com.simats.diawell123.data.model.resolveFoodEmoji
import com.simats.diawell123.ui.components.ElementPopUpContainer
import com.simats.diawell123.ui.theme.Diawell123Theme

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExploreFoodScreen(
    modifier: Modifier = Modifier,
    viewModel: DietViewModel = viewModel(),
    onBackClick: () -> Unit = {},
    onMealDetailsClick: (category: String, foodId: Int?, dishName: String?) -> Unit = { _, _, _ -> },
) {
    val context = LocalContext.current
    val uiState by viewModel.dailyDietState.collectAsState()
    val aiState by viewModel.aiRecommendationsState.collectAsState()

    val patientContext = aiState.data?.patientContext
    val userPrefText = buildString {
        append(patientContext?.dietaryPreference ?: "Vegetarian")
        if (!patientContext?.diabetesType.isNullOrBlank()) {
            append(" • ")
            append(patientContext?.diabetesType)
        }
        if (patientContext?.currentGlucoseMgDl != null) {
            append(" • Glucose: ${patientContext.currentGlucoseMgDl.toInt()} mg/dL")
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
                .padding(bottom = 100.dp)
                .verticalScroll(rememberScrollState()),
        ) {
            Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                Spacer(modifier = Modifier.height(16.dp))

                // Top Bar & Search Bar
                ElementPopUpContainer(delayMillis = 0) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            StyledBackButton(onBackClick = onBackClick)

                            Spacer(modifier = Modifier.width(14.dp))

                            Column {
                                Text(
                                    text = "Explore Food",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppTheme.colors.textPrimary,
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        // Search Bar
                        OutlinedTextField(
                            value = uiState.searchQuery,
                            onValueChange = { viewModel.onDailyDietSearchChanged(it) },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Rounded.Search,
                                    contentDescription = "Search",
                                    tint = Color(0xFFA855F7),
                                    modifier = Modifier.padding(start = 12.dp, end = 4.dp).size(20.dp),
                                )
                            },
                            trailingIcon = {
                                if (uiState.searchQuery.isNotEmpty()) {
                                    Icon(
                                        imageVector = Icons.Rounded.Close,
                                        contentDescription = "Clear",
                                        tint = AppTheme.colors.textMuted,
                                        modifier = Modifier
                                            .clickable { viewModel.onDailyDietSearchChanged("") }
                                            .padding(horizontal = 12.dp, vertical = 8.dp)
                                            .size(18.dp),
                                    )
                                }
                            },
                            placeholder = {
                                Text(
                                    text = "Search 1000+ dishes (e.g., Paneer, Dal, Chicken)...",
                                    fontSize = 13.sp,
                                    color = AppTheme.colors.textMuted,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = AppTheme.colors.textPrimary,
                                unfocusedTextColor = AppTheme.colors.textPrimary,
                                cursorColor = Color(0xFFA855F7),
                                focusedContainerColor = AppTheme.colors.inputBackground,
                                unfocusedContainerColor = AppTheme.colors.inputBackground,
                                focusedBorderColor = Color(0xFFA855F7),
                                unfocusedBorderColor = AppTheme.colors.inputBorder,
                            ),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Category Filter Pills
                ElementPopUpContainer(delayMillis = 80) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                    ) {
                        listOf("All", "Breakfast", "Lunch", "Snack", "Dinner").forEach { category ->
                            val isSelected = uiState.selectedCategory.equals(category, ignoreCase = true)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(20.dp))
                                    .background(if (isSelected) Color(0xFFA855F7) else AppTheme.colors.secondaryBackground)
                                    .clickable { viewModel.onDailyDietCategoryChanged(category) }
                                    .padding(horizontal = 14.dp, vertical = 6.dp),
                            ) {
                                Text(
                                    text = category,
                                    fontSize = 12.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                                    color = if (isSelected) Color.White else AppTheme.colors.textSecondary,
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // User Health & Preference Tag
                Text(
                    text = userPrefText,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFA855F7),
                )

                Spacer(modifier = Modifier.height(16.dp))

                // Hypoglycemia Clinical Alert Banner (if glucose < 70)
                if (aiState.data?.hypoglycemiaAlert != null) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(AppTheme.colors.warningBg)
                            .border(1.dp, AppTheme.colors.warningBorder, RoundedCornerShape(12.dp))
                            .padding(14.dp),
                    ) {
                        Text(
                            text = aiState.data!!.hypoglycemiaAlert!!,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = AppTheme.colors.warningText,
                            lineHeight = 17.sp,
                        )
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                }

                // Search Results / Search Prompt (AI recommendations removed, only searched food shown)
                ElementPopUpContainer(delayMillis = 140) {
                    Column {
                        val query = uiState.searchQuery.trim()
                        if (query.isBlank()) {
                            // Empty state prompting user to search
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 32.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(64.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFA855F7).copy(alpha = 0.12f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Search,
                                        contentDescription = null,
                                        tint = Color(0xFFA855F7),
                                        modifier = Modifier.size(32.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.height(12.dp))
                                Text(
                                    text = "Search for Any Food",
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppTheme.colors.textPrimary,
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "Type in the search bar above to view dishes, calories, and macros.",
                                    fontSize = 13.sp,
                                    color = AppTheme.colors.textSecondary,
                                    textAlign = TextAlign.Center,
                                    lineHeight = 18.sp,
                                    modifier = Modifier.padding(horizontal = 24.dp),
                                )
                                Spacer(modifier = Modifier.height(18.dp))
                                Text(
                                    text = "Popular Searches:",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = AppTheme.colors.textMuted,
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                                ) {
                                    listOf("Dosa", "Idli", "Chapati", "Dal", "Paneer", "Salad", "Oats", "Egg", "Rice").forEach { dish ->
                                        Box(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(16.dp))
                                                .background(AppTheme.colors.secondaryBackground)
                                                .border(1.dp, AppTheme.colors.border, RoundedCornerShape(16.dp))
                                                .clickable { viewModel.onDailyDietSearchChanged(dish) }
                                                .padding(horizontal = 12.dp, vertical = 6.dp),
                                        ) {
                                            Text(
                                                text = dish,
                                                fontSize = 12.sp,
                                                color = AppTheme.colors.textPrimary,
                                            )
                                        }
                                    }
                                }
                            }
                        } else {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = if (uiState.isLoading && uiState.filteredMeals.isEmpty()) {
                                        "Searching \"$query\"..."
                                    } else {
                                        "Search Results (${uiState.filteredMeals.size} found)"
                                    },
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = AppTheme.colors.textPrimary,
                                )
                                if (uiState.isLoading) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(16.dp),
                                        strokeWidth = 2.dp,
                                        color = Color(0xFFA855F7)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            if (uiState.filteredMeals.isNotEmpty()) {
                                uiState.filteredMeals.forEach { meal ->
                                    key(meal.id, meal.title) {
                                        ExploreMealCard(
                                            icon = meal.icon,
                                            category = meal.category.uppercase(),
                                            name = meal.title,
                                            serving = "${meal.portion} • ${meal.calories}",
                                            macros = "C:${meal.carbsG.toInt()}g • P:${meal.proteinG.toInt()}g • F:${meal.fatG.toInt()}g",
                                            onClick = { onMealDetailsClick(meal.category, meal.id, meal.title) },
                                            onAddClick = {
                                                val calNum = meal.calories.replace(Regex("[^0-9]"), "").toIntOrNull() ?: 250
                                                viewModel.logCustomMeal(
                                                    category = meal.category,
                                                    title = meal.title,
                                                    portion = meal.portion,
                                                    calories = calNum,
                                                    carbs = meal.carbsG,
                                                    protein = meal.proteinG,
                                                    fat = meal.fatG,
                                                    icon = meal.icon,
                                                    onSuccess = {
                                                        Toast.makeText(context, "Added ${meal.title} to your food log!", Toast.LENGTH_SHORT).show()
                                                    }
                                                )
                                            }
                                        )
                                        Spacer(modifier = Modifier.height(10.dp))
                                    }
                                }
                            } else if (uiState.isLoading) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 32.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        CircularProgressIndicator(
                                            color = Color(0xFFA855F7),
                                            modifier = Modifier.size(32.dp)
                                        )
                                        Spacer(modifier = Modifier.height(10.dp))
                                        Text(
                                            text = "Searching dishes for \"$query\"...",
                                            fontSize = 13.sp,
                                            color = AppTheme.colors.textSecondary,
                                        )
                                    }
                                }
                            } else {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(vertical = 32.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Box(
                                            modifier = Modifier
                                                .size(56.dp)
                                                .clip(CircleShape)
                                                .background(Color(0xFFA855F7).copy(alpha = 0.12f)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.Restaurant,
                                                contentDescription = null,
                                                tint = Color(0xFFA855F7),
                                                modifier = Modifier.size(28.dp)
                                            )
                                        }
                                        Spacer(modifier = Modifier.height(8.dp))
                                        Text(
                                            text = "No matching dishes found for \"$query\"",
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = AppTheme.colors.textSecondary,
                                            textAlign = TextAlign.Center,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                // Clinical Disclaimer Note
                ElementPopUpContainer(delayMillis = 260) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(AppTheme.colors.secondaryBackground)
                            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(12.dp))
                            .padding(12.dp),
                    ) {
                        Text(
                            text = aiState.data?.disclaimer
                                ?: "Medical Disclaimer: Suggestions are calculated from nutritional dataset values and personal health context. Always consult your physician or registered dietitian before altering your diabetes meal plan.",
                            fontSize = 10.sp,
                            color = AppTheme.colors.textMuted,
                            lineHeight = 14.sp,
                        )
                    }
                }

                Spacer(modifier = Modifier.height(24.dp))
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AiRecommendedFoodCard(
    item: RecommendedFoodItem,
    onClick: () -> Unit = {},
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(AppTheme.colors.cardBackground)
            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(14.dp))
            .clickable { onClick() }
            .padding(14.dp),
    ) {
        Column {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(text = resolveFoodEmoji(item.icon, item.title), fontSize = 20.sp)
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = item.category.uppercase(),
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFA855F7),
                            letterSpacing = 0.5.sp,
                        )
                        Text(
                            text = item.title,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppTheme.colors.textPrimary,
                        )
                    }
                }

                // Match Suitability Score Badge
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            brush = Brush.horizontalGradient(
                                colors = listOf(Color(0xFF1E1B4B), Color(0xFF7E22CE), Color(0xFFA855F7)),
                            ),
                        )
                        .padding(horizontal = 8.dp, vertical = 4.dp),
                ) {
                    Text(
                        text = "${item.recommendationScore}% Match",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Portion and Nutrition Macro Summary
            Text(
                text = "${item.portion} • ${item.caloriesLabel} • Carbs ${item.carbsG}g • Fibre ${item.fibreG}g • Sugar ${item.freeSugarG}g",
                fontSize = 11.sp,
                color = AppTheme.colors.textSecondary,
            )

            if (item.recommendationReason.isNotBlank()) {
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Lightbulb,
                        contentDescription = null,
                        tint = Color(0xFF2E7D32),
                        modifier = Modifier.size(13.dp)
                    )
                    Text(
                        text = item.recommendationReason,
                        fontSize = 11.sp,
                        color = Color(0xFF2E7D32),
                        lineHeight = 15.sp,
                    )
                }
            }

            if (item.highlights.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    item.highlights.forEach { tag ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(AppTheme.colors.secondaryBackground)
                                .padding(horizontal = 6.dp, vertical = 3.dp),
                        ) {
                            Text(
                                text = tag,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (AppTheme.colors.isDark) Color(0xFFF0ABFC) else Color(0xFF7E22CE),
                            )
                        }
                    }

                    item.glycemicImpact?.badge?.let { giBadge ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(AppTheme.colors.successBg)
                                .padding(horizontal = 6.dp, vertical = 3.dp),
                        ) {
                            Text(
                                text = giBadge,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = AppTheme.colors.successText,
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ExploreMealCard(
    icon: String,
    category: String,
    name: String,
    serving: String,
    macros: String,
    onClick: () -> Unit = {},
    onAddClick: (() -> Unit)? = null,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(AppTheme.colors.cardBackground)
            .border(1.dp, AppTheme.colors.border, RoundedCornerShape(14.dp))
            .clickable { onClick() }
            .padding(12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = resolveFoodEmoji(icon, name), fontSize = 28.sp)
                Spacer(modifier = Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = category,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFFA855F7),
                        letterSpacing = 0.5.sp,
                    )
                    Text(
                        text = name,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppTheme.colors.textPrimary,
                    )
                    Text(
                        text = serving,
                        fontSize = 11.sp,
                        color = AppTheme.colors.textSecondary,
                    )
                    Text(
                        text = macros,
                        fontSize = 10.sp,
                        color = AppTheme.colors.textMuted,
                    )
                }
            }

            Spacer(modifier = Modifier.width(8.dp))

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (AppTheme.colors.isDark) AppTheme.colors.elevatedSurface else Color(0xFFF5F3FF))
                    .border(1.dp, Color(0xFFA855F7).copy(alpha = 0.4f), RoundedCornerShape(8.dp))
                    .clickable { onAddClick?.invoke() }
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = "+ Add",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFA855F7),
                )
            }
        }
    }
}

@Preview(showBackground = true, showSystemUi = true)
@Composable
fun ExploreFoodScreenPreview() {
    Diawell123Theme {
        ExploreFoodScreen()
    }
}
