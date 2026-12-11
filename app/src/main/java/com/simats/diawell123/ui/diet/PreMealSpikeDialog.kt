package com.simats.diawell123.ui.diet

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.PhotoCamera
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.simats.diawell123.data.api.ApiClient
import com.simats.diawell123.data.api.NetworkConstants
import com.simats.diawell123.data.model.FoodLogRequest
import com.simats.diawell123.data.model.PreMealSimulationResult
import com.simats.diawell123.data.model.PreMealVisionResponse
import com.simats.diawell123.ui.theme.AppTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.toRequestBody

@Composable
fun PreMealSpikeDialog(
    onDismiss: () -> Unit,
    onMealLogged: () -> Unit = {},
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var isLoading by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var visionResult by remember { mutableStateOf<PreMealVisionResponse?>(null) }
    var simResult by remember { mutableStateOf<PreMealSimulationResult?>(null) }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri == null) return@rememberLauncherForActivityResult
        isLoading = true
        errorMsg = null
        scope.launch {
            try {
                val bytes = withContext(Dispatchers.IO) {
                    val raw = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                        ?: return@withContext null
                    val bmp = android.graphics.BitmapFactory.decodeByteArray(raw, 0, raw.size)
                        ?: return@withContext raw
                    val maxDim = maxOf(bmp.width, bmp.height)
                    val scaled = if (maxDim > 800 && bmp.width > 0 && bmp.height > 0) {
                        val scale = 800f / maxDim.toFloat()
                        android.graphics.Bitmap.createScaledBitmap(
                            bmp,
                            (bmp.width * scale).toInt().coerceAtLeast(1),
                            (bmp.height * scale).toInt().coerceAtLeast(1),
                            true
                        )
                    } else {
                        bmp
                    }
                    val baos = java.io.ByteArrayOutputStream()
                    scaled.compress(android.graphics.Bitmap.CompressFormat.JPEG, 80, baos)
                    baos.toByteArray()
                }
                if (bytes == null) {
                    errorMsg = "Could not read selected image."
                    isLoading = false
                    return@launch
                }

                val reqBody = bytes.toRequestBody("image/jpeg".toMediaTypeOrNull())
                val part = MultipartBody.Part.createFormData("image", "plate.jpg", reqBody)
                val visionUrl = "${NetworkConstants.BASE_URL}diet/pre_meal_scan.php"

                val visionResp = ApiClient.dietApiService.scanPreMealPlate(visionUrl, part)
                if (!visionResp.isSuccessful || visionResp.body() == null) {
                    val rawErr = visionResp.errorBody()?.string() ?: ""
                    val cleanErr = try {
                        org.json.JSONObject(rawErr).optString("detail").ifBlank { rawErr }
                    } catch (_: Exception) {
                        rawErr
                    }.take(180).ifBlank { "HTTP ${visionResp.code()}" }
                    errorMsg = "Vision scan failed: $cleanErr"
                    isLoading = false
                    return@launch
                }
                val vision = visionResp.body()!!
                visionResult = vision

                val simResp = ApiClient.dietApiService.simulatePreMealSpike(
                    userId = 1,
                    netCarbsG = vision.netCarbsG ?: 40f,
                    proteinG = vision.proteinG ?: 12f,
                    fatG = vision.fatG ?: 10f,
                    giTier = vision.giTier ?: 2,
                )
                if (simResp.isSuccessful) {
                    simResult = simResp.body()?.data?.simulation
                } else {
                    errorMsg = "Simulation failed (${simResp.code()})"
                }
            } catch (e: Exception) {
                errorMsg = e.message ?: "Error running pre-meal check"
            } finally {
                isLoading = false
            }
        }
    }

    Dialog(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(AppTheme.colors.cardBackground)
                .border(1.dp, AppTheme.colors.border, RoundedCornerShape(24.dp))
                .padding(18.dp)
                .verticalScroll(rememberScrollState()),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Pre-Meal Spike Check",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppTheme.colors.textPrimary,
                    )
                    Text(
                        text = "Scan your plate before eating to see walk-to-balance mins",
                        fontSize = 12.sp,
                        color = AppTheme.colors.textSecondary,
                    )
                }
                IconButton(onClick = onDismiss) {
                    Icon(
                        imageVector = Icons.Rounded.Close,
                        contentDescription = "Close",
                        tint = AppTheme.colors.textSecondary,
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Button(
                onClick = { imagePicker.launch("image/*") },
                enabled = !isLoading,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7C3AED)),
            ) {
                Icon(
                    imageVector = Icons.Rounded.PhotoCamera,
                    contentDescription = null,
                    tint = Color.White,
                )
                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                Text(
                    text = if (isLoading) "Analyzing Plate..." else "Pick Meal Photo",
                    fontWeight = FontWeight.Bold,
                    color = Color.White,
                )
            }

            if (isLoading) {
                Spacer(modifier = Modifier.height(16.dp))
                CircularProgressIndicator(
                    modifier = Modifier.align(Alignment.CenterHorizontally),
                    color = Color(0xFF7C3AED),
                )
            }

            errorMsg?.let { err ->
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = err,
                    fontSize = 12.sp,
                    color = Color(0xFFE11D48),
                )
            }

            val v = visionResult
            val s = simResult
            if (v != null && s != null) {
                Spacer(modifier = Modifier.height(14.dp))
                PreMealSpikeCard(
                    vision = v,
                    simulation = s,
                    onLogThisMeal = {
                        scope.launch {
                            try {
                                ApiClient.dietApiService.logMeal(
                                    FoodLogRequest(
                                        foodName = v.foodItems ?: "Pre-Meal Scan",
                                        calories = (v.calories ?: 350f).toInt(),
                                        carbsG = v.netCarbsG ?: 35f,
                                        proteinG = v.proteinG ?: 12f,
                                        fatG = v.fatG ?: 10f,
                                        mealCategory = "lunch",
                                    )
                                )
                            } catch (_: Exception) {
                            } finally {
                                onMealLogged()
                                onDismiss()
                            }
                        }
                    },
                )
            }
        }
    }
}
