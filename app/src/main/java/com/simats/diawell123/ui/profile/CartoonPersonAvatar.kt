package com.simats.diawell123.ui.profile

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.simats.diawell123.ui.theme.AppTheme

/**
 * Visual Archetypes categorized by biological age brackets and gender.
 */
enum class CartoonArchetype {
    YOUNG_BOY,     // Male, < 20 (Cool teen / youth with spiky hair & hoodie)
    ADULT_MAN,     // Male, 20..55 (Sharp gentleman with neat pompadour & collar)
    SENIOR_MAN,    // Male, > 55 (Kind grandfather with silver hair, spectacles & mustache)
    YOUNG_GIRL,    // Female, < 20 (Cute teen / girl with ponytail puffs & cute hairclip)
    ADULT_WOMAN,   // Female, 20..55 (Modern stylish woman with flowing wavy bob & earrings)
    SENIOR_WOMAN,  // Female, > 55 (Sweet grandmother with silver curls, pearls & spectacles)
    NEUTRAL        // Neutral / Health mascot with DiaWell smart headset
}

/**
 * Resolves the visual archetype given the user's age and gender.
 */
fun resolveCartoonArchetype(age: Int?, gender: String?): CartoonArchetype {
    val cleanGender = gender?.trim()?.lowercase().orEmpty()
    val isFemale = cleanGender.contains("female") || cleanGender.contains("woman") || cleanGender.contains("girl")
    val isMale = cleanGender.contains("male") || cleanGender.contains("man") || cleanGender.contains("boy")
    val effectiveAge = age ?: 26 // Sensible default if age is not specified

    return when {
        isFemale -> when {
            effectiveAge < 20 -> CartoonArchetype.YOUNG_GIRL
            effectiveAge > 55 -> CartoonArchetype.SENIOR_WOMAN
            else -> CartoonArchetype.ADULT_WOMAN
        }
        isMale -> when {
            effectiveAge < 20 -> CartoonArchetype.YOUNG_BOY
            effectiveAge > 55 -> CartoonArchetype.SENIOR_MAN
            else -> CartoonArchetype.ADULT_MAN
        }
        else -> when {
            effectiveAge < 20 -> CartoonArchetype.YOUNG_BOY
            effectiveAge > 55 -> CartoonArchetype.SENIOR_MAN
            else -> CartoonArchetype.NEUTRAL
        }
    }
}

/**
 * Cartoon Animated Person Avatar Component.
 * Automatically generates a custom, animated cartoon character based on patient Age & Gender.
 * - Scalable pure vector Compose Canvas (renders pin-sharp from 32dp to 256dp).
 * - Animated lifelike eye blink cycle.
 * - Subtle gentle breathing floating oscillation.
 * - Ambient dynamic glowing aura.
 */
@Composable
fun CartoonPersonAvatar(
    modifier: Modifier = Modifier,
    sizeDp: Dp = 48.dp,
    age: Int? = null,
    gender: String? = null,
    animated: Boolean = true,
) {
    val archetype = resolveCartoonArchetype(age, gender)

    val transition = rememberInfiniteTransition(label = "CartoonAvatarTransition")

    val bobOffset by if (animated) {
        transition.animateFloat(
            initialValue = -1.2f,
            targetValue = 1.2f,
            animationSpec = infiniteRepeatable(
                animation = tween(2200, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "BobbingMotion"
        )
    } else {
        androidx.compose.runtime.remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    }

    val blinkScale by if (animated) {
        transition.animateFloat(
            initialValue = 1f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = keyframes {
                    durationMillis = 3600
                    1f at 0
                    1f at 3100
                    0.08f at 3250
                    1f at 3400
                    1f at 3600
                },
                repeatMode = RepeatMode.Restart
            ),
            label = "EyeBlink"
        )
    } else {
        androidx.compose.runtime.remember { androidx.compose.runtime.mutableFloatStateOf(1f) }
    }

    val auraPulse by if (animated) {
        transition.animateFloat(
            initialValue = 0.20f,
            targetValue = 0.45f,
            animationSpec = infiniteRepeatable(
                animation = tween(1800, easing = LinearEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "AuraPulse"
        )
    } else {
        androidx.compose.runtime.remember { androidx.compose.runtime.mutableFloatStateOf(0.25f) }
    }

    val isDarkTheme = AppTheme.colors.isDark

    Box(
        modifier = modifier
            .size(sizeDp)
            .clip(CircleShape)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawCartoonAvatar(
                archetype = archetype,
                bobOffset = bobOffset,
                blinkScale = blinkScale,
                auraPulse = auraPulse,
                isDarkTheme = isDarkTheme
            )
        }
    }
}

/**
 * Master Drawing Procedure for Cartoon Characters on Compose DrawScope.
 */
private fun DrawScope.drawCartoonAvatar(
    archetype: CartoonArchetype,
    bobOffset: Float,
    blinkScale: Float,
    auraPulse: Float,
    isDarkTheme: Boolean = true,
) {
    val w = size.width
    val h = size.height
    val u = w / 100f // 1% normalization unit
    val bob = bobOffset * u * 0.8f
    val blink = blinkScale.coerceIn(0.08f, 1f)

    // 1. DIAWELL OBSIDIAN PURPLE / MEDICAL VIOLET THEMATIC BACKGROUND GRADIENT
    val bgColors = if (isDarkTheme) {
        when (archetype) {
            CartoonArchetype.YOUNG_BOY -> listOf(Color(0xFF7E22CE), Color(0xFF4C1D95), Color(0xFF130B24))
            CartoonArchetype.YOUNG_GIRL -> listOf(Color(0xFFA855F7), Color(0xFF6B21A8), Color(0xFF1A0B2E))
            CartoonArchetype.ADULT_MAN -> listOf(Color(0xFF6D28D9), Color(0xFF3B0764), Color(0xFF0F0B1A))
            CartoonArchetype.ADULT_WOMAN -> listOf(Color(0xFFC084FC), Color(0xFF7E22CE), Color(0xFF1E1035))
            CartoonArchetype.SENIOR_MAN -> listOf(Color(0xFF7C3AED), Color(0xFF4C1D95), Color(0xFF130B24))
            CartoonArchetype.SENIOR_WOMAN -> listOf(Color(0xFF9333EA), Color(0xFF581C87), Color(0xFF1A0B2E))
            CartoonArchetype.NEUTRAL -> listOf(Color(0xFFA855F7), Color(0xFF6B21A8), Color(0xFF0F0B1A))
        }
    } else {
        when (archetype) {
            CartoonArchetype.YOUNG_GIRL,
            CartoonArchetype.ADULT_WOMAN,
            CartoonArchetype.SENIOR_WOMAN -> listOf(Color(0xFFFAF5FF), Color(0xFFE9D5FF), Color(0xFFC084FC))
            else -> listOf(Color(0xFFF5F3FF), Color(0xFFDDD6FE), Color(0xFFA855F7))
        }
    }

    drawCircle(
        brush = Brush.radialGradient(
            colors = bgColors,
            center = Offset(w * 0.5f, h * 0.45f),
            radius = w * 0.72f
        ),
        radius = w / 2f,
        center = Offset(w / 2f, h / 2f)
    )

    // Ambient pulsing Medical Violet aura ring (dual-layer glow + crisp rim)
    drawCircle(
        color = (if (isDarkTheme) Color(0xFFA855F7) else Color(0xFF9333EA)).copy(alpha = auraPulse * 0.30f),
        radius = (w / 2f) - 2.5f * u,
        center = Offset(w / 2f, h / 2f),
        style = Stroke(width = 4f * u)
    )
    drawCircle(
        color = (if (isDarkTheme) Color(0xFFF0ABFC) else Color(0xFF7E22CE)).copy(alpha = auraPulse * 0.55f),
        radius = (w / 2f) - 1.2f * u,
        center = Offset(w / 2f, h / 2f),
        style = Stroke(width = 1.6f * u)
    )

    // Subtle Liquid Glass bokeh highlights in background
    drawCircle(
        color = Color(0xFFE879F9).copy(alpha = if (isDarkTheme) 0.14f else 0.18f),
        radius = 18f * u,
        center = Offset(78f * u, 24f * u)
    )
    drawCircle(
        color = Color(0xFFC084FC).copy(alpha = if (isDarkTheme) 0.12f else 0.16f),
        radius = 12f * u,
        center = Offset(20f * u, 72f * u)
    )

    // 2. SKIN TONES SETUP
    val (skinBase, skinShadow) = when (archetype) {
        CartoonArchetype.YOUNG_BOY, CartoonArchetype.YOUNG_GIRL -> Color(0xFFFFDFBA) to Color(0xFFEBC199)
        CartoonArchetype.ADULT_MAN, CartoonArchetype.ADULT_WOMAN -> Color(0xFFF5CFAB) to Color(0xFFE0AE82)
        CartoonArchetype.SENIOR_MAN, CartoonArchetype.SENIOR_WOMAN -> Color(0xFFEED0B4) to Color(0xFFD5AF8E)
        CartoonArchetype.NEUTRAL -> Color(0xFFF5D0A9) to Color(0xFFE0AE82)
    }

    // 3. BACK HAIR (for Adult Woman & Young Girl side hair)
    if (archetype == CartoonArchetype.ADULT_WOMAN) {
        val hairPath = Path().apply {
            moveTo(22f * u, 42f * u + bob)
            cubicTo(14f * u, 55f * u + bob, 15f * u, 70f * u + bob, 22f * u, 75f * u + bob)
            cubicTo(26f * u, 78f * u + bob, 32f * u, 74f * u + bob, 30f * u, 65f * u + bob)
            lineTo(30f * u, 48f * u + bob)
            close()
        }
        val hairPathRight = Path().apply {
            moveTo(78f * u, 42f * u + bob)
            cubicTo(86f * u, 55f * u + bob, 85f * u, 70f * u + bob, 78f * u, 75f * u + bob)
            cubicTo(74f * u, 78f * u + bob, 68f * u, 74f * u + bob, 70f * u, 65f * u + bob)
            lineTo(70f * u, 48f * u + bob)
            close()
        }
        drawPath(hairPath, Color(0xFF261814))
        drawPath(hairPathRight, Color(0xFF261814))
    } else if (archetype == CartoonArchetype.YOUNG_GIRL) {
        // High Cute Ponytail side puffs
        drawCircle(Color(0xFF3F1D11), radius = 8f * u, center = Offset(22f * u, 28f * u + bob))
        drawCircle(Color(0xFF3F1D11), radius = 8f * u, center = Offset(78f * u, 28f * u + bob))
        // Cute hair bows / scrunchies in Medical Violet accent
        drawCircle(Color(0xFFC084FC), radius = 3.5f * u, center = Offset(24f * u, 31f * u + bob))
        drawCircle(Color(0xFFC084FC), radius = 3.5f * u, center = Offset(76f * u, 31f * u + bob))
    }

    // 4. SHOULDERS & CLOTHING
    val bodyPath = Path().apply {
        moveTo(10f * u, 105f * u)
        cubicTo(12f * u, 82f * u + bob, 25f * u, 74f * u + bob, 38f * u, 73f * u + bob)
        lineTo(62f * u, 73f * u + bob)
        cubicTo(75f * u, 74f * u + bob, 88f * u, 82f * u + bob, 90f * u, 105f * u)
        close()
    }

    val (clothesTop, clothesBottom, collarColor) = when (archetype) {
        CartoonArchetype.YOUNG_BOY -> Triple(Color(0xFF7C3AED), Color(0xFF3B0764), Color(0xFFDDD6FE))
        CartoonArchetype.YOUNG_GIRL -> Triple(Color(0xFFC026D3), Color(0xFF581C87), Color(0xFFFAE8FF))
        CartoonArchetype.ADULT_MAN -> Triple(Color(0xFF6D28D9), Color(0xFF1E1B4B), Color(0xFFC4B5FD))
        CartoonArchetype.ADULT_WOMAN -> Triple(Color(0xFF9333EA), Color(0xFF3B0764), Color(0xFFF3E8FF))
        CartoonArchetype.SENIOR_MAN -> Triple(Color(0xFF5B21B6), Color(0xFF1E1B4B), Color(0xFFE9D5FF))
        CartoonArchetype.SENIOR_WOMAN -> Triple(Color(0xFF7E22CE), Color(0xFF3B0764), Color(0xFFF5D0FE))
        CartoonArchetype.NEUTRAL -> Triple(Color(0xFF6B21A8), Color(0xFF1E1B4B), Color(0xFFE9D5FF))
    }

    drawPath(
        path = bodyPath,
        brush = Brush.verticalGradient(
            colors = listOf(clothesTop, clothesBottom),
            startY = 72f * u + bob,
            endY = 105f * u
        )
    )

    // Subtle shoulder specular rim
    val shoulderHighlight = Path().apply {
        moveTo(18f * u, 88f * u + bob)
        cubicTo(24f * u, 77f * u + bob, 32f * u, 74.5f * u + bob, 39f * u, 73.5f * u + bob)
    }
    drawPath(
        path = shoulderHighlight,
        color = Color.White.copy(alpha = 0.25f),
        style = Stroke(width = 1.4f * u, cap = StrokeCap.Round)
    )

    // Inner collar detail
    val collarPath = Path().apply {
        moveTo(42f * u, 73f * u + bob)
        lineTo(50f * u, 84f * u + bob)
        lineTo(58f * u, 73f * u + bob)
        close()
    }
    drawPath(collarPath, collarColor)

    // 5. NECK
    val neckPath = Path().apply {
        moveTo(44f * u, 62f * u + bob)
        lineTo(43f * u, 75f * u + bob)
        lineTo(57f * u, 75f * u + bob)
        lineTo(56f * u, 62f * u + bob)
        close()
    }
    drawPath(neckPath, skinShadow)

    // 6. EARS
    // Left ear
    drawOval(
        color = skinBase,
        topLeft = Offset(25f * u, 42f * u + bob),
        size = Size(8f * u, 11f * u)
    )
    drawOval(
        color = skinShadow,
        topLeft = Offset(27f * u, 44.5f * u + bob),
        size = Size(4.5f * u, 6f * u)
    )

    // Right ear
    drawOval(
        color = skinBase,
        topLeft = Offset(67f * u, 42f * u + bob),
        size = Size(8f * u, 11f * u)
    )
    drawOval(
        color = skinShadow,
        topLeft = Offset(68.5f * u, 44.5f * u + bob),
        size = Size(4.5f * u, 6f * u)
    )

    // Earrings for Women
    if (archetype == CartoonArchetype.ADULT_WOMAN) {
        drawCircle(Color(0xFFFBBF24), radius = 2.2f * u, center = Offset(27f * u, 51f * u + bob))
        drawCircle(Color(0xFFFBBF24), radius = 2.2f * u, center = Offset(73f * u, 51f * u + bob))
        drawCircle(Color.White, radius = 0.8f * u, center = Offset(26.5f * u, 50.5f * u + bob))
        drawCircle(Color.White, radius = 0.8f * u, center = Offset(72.5f * u, 50.5f * u + bob))
    } else if (archetype == CartoonArchetype.SENIOR_WOMAN) {
        drawCircle(Color.White, radius = 2.4f * u, center = Offset(27f * u, 51f * u + bob))
        drawCircle(Color.White, radius = 2.4f * u, center = Offset(73f * u, 51f * u + bob))
    }

    // 7. FACE OVAL (with soft 3D-lite radial lighting)
    drawOval(
        brush = Brush.radialGradient(
            colors = listOf(skinBase, skinBase, skinShadow.copy(alpha = 0.85f)),
            center = Offset(46f * u, 40f * u + bob),
            radius = 28f * u
        ),
        topLeft = Offset(29f * u, 24f * u + bob),
        size = Size(42f * u, 44f * u)
    )

    // 8. ROSY CHEEKS
    val blushColor = Color(0xFFFB7185).copy(alpha = 0.38f)
    drawOval(
        color = blushColor,
        topLeft = Offset(33f * u, 50f * u + bob),
        size = Size(8f * u, 5f * u)
    )
    drawOval(
        color = blushColor,
        topLeft = Offset(59f * u, 50f * u + bob),
        size = Size(8f * u, 5f * u)
    )

    // 9. ANIMATED EYES (Cartoony Big Eyes + Specular Highlights + Lifelike Blink)
    val leftEyeCenter = Offset(41f * u, 44.5f * u + bob)
    val rightEyeCenter = Offset(59f * u, 44.5f * u + bob)

    if (blink > 0.25f) {
        val eyeH = 7.5f * u * blink
        val irisH = 5.8f * u * blink

        // Eye White
        drawOval(
            color = Color.White,
            topLeft = Offset(leftEyeCenter.x - 3.8f * u, leftEyeCenter.y - eyeH / 2f),
            size = Size(7.6f * u, eyeH)
        )
        drawOval(
            color = Color.White,
            topLeft = Offset(rightEyeCenter.x - 3.8f * u, rightEyeCenter.y - eyeH / 2f),
            size = Size(7.6f * u, eyeH)
        )

        // Iris Colors
        val irisColor = when (archetype) {
            CartoonArchetype.YOUNG_BOY -> Color(0xFF1E293B)
            CartoonArchetype.YOUNG_GIRL -> Color(0xFF451A03)
            CartoonArchetype.ADULT_MAN -> Color(0xFF0F172A)
            CartoonArchetype.ADULT_WOMAN -> Color(0xFF3F1D11)
            CartoonArchetype.SENIOR_MAN -> Color(0xFF334155)
            CartoonArchetype.SENIOR_WOMAN -> Color(0xFF475569)
            CartoonArchetype.NEUTRAL -> Color(0xFF0F766E)
        }

        // Left Iris
        drawOval(
            color = irisColor,
            topLeft = Offset(leftEyeCenter.x - 2.8f * u, leftEyeCenter.y - irisH / 2f),
            size = Size(5.6f * u, irisH)
        )
        // Right Iris
        drawOval(
            color = irisColor,
            topLeft = Offset(rightEyeCenter.x - 2.8f * u, rightEyeCenter.y - irisH / 2f),
            size = Size(5.6f * u, irisH)
        )

        // Specular Sparkle Shine (Signature Disney/Anime cartoon eyes)
        val bigShineR = 1.6f * u * blink
        val smallShineR = 0.8f * u * blink

        // Left eye shines
        drawCircle(Color.White, radius = bigShineR, center = Offset(leftEyeCenter.x + 1.2f * u, leftEyeCenter.y - 1.2f * u * blink))
        drawCircle(Color.White, radius = smallShineR, center = Offset(leftEyeCenter.x - 1.2f * u, leftEyeCenter.y + 1.2f * u * blink))

        // Right eye shines
        drawCircle(Color.White, radius = bigShineR, center = Offset(rightEyeCenter.x + 1.2f * u, rightEyeCenter.y - 1.2f * u * blink))
        drawCircle(Color.White, radius = smallShineR, center = Offset(rightEyeCenter.x - 1.2f * u, rightEyeCenter.y + 1.2f * u * blink))

        // Eyelash line
        val lashStroke = Stroke(width = 1.5f * u, cap = StrokeCap.Round)
        val leftLash = Path().apply {
            moveTo(leftEyeCenter.x - 3.8f * u, leftEyeCenter.y - 0.5f * u)
            cubicTo(leftEyeCenter.x - 1f * u, leftEyeCenter.y - eyeH / 2f - 0.8f * u, leftEyeCenter.x + 2f * u, leftEyeCenter.y - eyeH / 2f - 0.8f * u, leftEyeCenter.x + 4f * u, leftEyeCenter.y - 0.5f * u)
        }
        val rightLash = Path().apply {
            moveTo(rightEyeCenter.x - 4f * u, rightEyeCenter.y - 0.5f * u)
            cubicTo(rightEyeCenter.x - 2f * u, rightEyeCenter.y - eyeH / 2f - 0.8f * u, rightEyeCenter.x + 1f * u, rightEyeCenter.y - eyeH / 2f - 0.8f * u, rightEyeCenter.x + 3.8f * u, rightEyeCenter.y - 0.5f * u)
        }
        drawPath(leftLash, Color(0xFF1E1B18), style = lashStroke)
        drawPath(rightLash, Color(0xFF1E1B18), style = lashStroke)

        // Wing flick for women
        if (archetype == CartoonArchetype.YOUNG_GIRL || archetype == CartoonArchetype.ADULT_WOMAN) {
            drawLine(
                color = Color(0xFF1E1B18),
                start = Offset(leftEyeCenter.x - 3.8f * u, leftEyeCenter.y - 0.5f * u),
                end = Offset(leftEyeCenter.x - 5.2f * u, leftEyeCenter.y - 2f * u),
                strokeWidth = 1.5f * u,
                cap = StrokeCap.Round
            )
            drawLine(
                color = Color(0xFF1E1B18),
                start = Offset(rightEyeCenter.x + 3.8f * u, rightEyeCenter.y - 0.5f * u),
                end = Offset(rightEyeCenter.x + 5.2f * u, rightEyeCenter.y - 2f * u),
                strokeWidth = 1.5f * u,
                cap = StrokeCap.Round
            )
        }
    } else {
        // Closed joyful blinking eyes (⌒ ⌒)
        val blinkStroke = Stroke(width = 2.0f * u, cap = StrokeCap.Round)
        val leftClosed = Path().apply {
            moveTo(leftEyeCenter.x - 3.8f * u, leftEyeCenter.y + 0.5f * u)
            cubicTo(leftEyeCenter.x - 1f * u, leftEyeCenter.y - 2.5f * u, leftEyeCenter.x + 1f * u, leftEyeCenter.y - 2.5f * u, leftEyeCenter.x + 3.8f * u, leftEyeCenter.y + 0.5f * u)
        }
        val rightClosed = Path().apply {
            moveTo(rightEyeCenter.x - 3.8f * u, rightEyeCenter.y + 0.5f * u)
            cubicTo(rightEyeCenter.x - 1f * u, rightEyeCenter.y - 2.5f * u, rightEyeCenter.x + 1f * u, rightEyeCenter.y - 2.5f * u, rightEyeCenter.x + 3.8f * u, rightEyeCenter.y + 0.5f * u)
        }
        drawPath(leftClosed, Color(0xFF1E1B18), style = blinkStroke)
        drawPath(rightClosed, Color(0xFF1E1B18), style = blinkStroke)
    }

    // 10. EYEBROWS
    val browColor = when (archetype) {
        CartoonArchetype.SENIOR_MAN, CartoonArchetype.SENIOR_WOMAN -> Color(0xFFCBD5E1)
        CartoonArchetype.YOUNG_GIRL -> Color(0xFF5A2E17)
        CartoonArchetype.ADULT_WOMAN -> Color(0xFF3B1D11)
        else -> Color(0xFF1E1B18)
    }
    val browStroke = Stroke(width = if (archetype == CartoonArchetype.SENIOR_MAN) 2.4f * u else 1.8f * u, cap = StrokeCap.Round)

    val leftBrow = Path().apply {
        moveTo(leftEyeCenter.x - 3.5f * u, 38f * u + bob)
        cubicTo(leftEyeCenter.x - 1f * u, 36f * u + bob, leftEyeCenter.x + 2f * u, 36.5f * u + bob, leftEyeCenter.x + 3.8f * u, 38.5f * u + bob)
    }
    val rightBrow = Path().apply {
        moveTo(rightEyeCenter.x - 3.8f * u, 38.5f * u + bob)
        cubicTo(rightEyeCenter.x - 2f * u, 36.5f * u + bob, rightEyeCenter.x + 1f * u, 36f * u + bob, rightEyeCenter.x + 3.5f * u, 38f * u + bob)
    }
    drawPath(leftBrow, browColor, style = browStroke)
    drawPath(rightBrow, browColor, style = browStroke)

    // 11. NOSE
    val nosePath = Path().apply {
        moveTo(49f * u, 49f * u + bob)
        cubicTo(50.5f * u, 50.5f * u + bob, 51.5f * u, 50f * u + bob, 51f * u, 49f * u + bob)
    }
    drawPath(nosePath, skinShadow, style = Stroke(width = 1.4f * u, cap = StrokeCap.Round))

    // 12. SMILE & MOUTH
    val smileStroke = Stroke(width = 1.8f * u, cap = StrokeCap.Round)
    when (archetype) {
        CartoonArchetype.YOUNG_BOY, CartoonArchetype.YOUNG_GIRL -> {
            // Joyful open cartoon smile with teeth
            val mouthOpen = Path().apply {
                moveTo(43f * u, 55f * u + bob)
                cubicTo(45f * u, 61f * u + bob, 55f * u, 61f * u + bob, 57f * u, 55f * u + bob)
                close()
            }
            drawPath(mouthOpen, Color(0xFFBE123C))
            // Teeth line
            val teethPath = Path().apply {
                moveTo(44.5f * u, 55.5f * u + bob)
                cubicTo(47f * u, 58f * u + bob, 53f * u, 58f * u + bob, 55.5f * u, 55.5f * u + bob)
                lineTo(55.5f * u, 55f * u + bob)
                lineTo(44.5f * u, 55f * u + bob)
                close()
            }
            drawPath(teethPath, Color.White)
        }
        else -> {
            // Confident warm curved smile arc
            val gentleSmile = Path().apply {
                moveTo(43.5f * u, 55.5f * u + bob)
                cubicTo(46.5f * u, 59.5f * u + bob, 53.5f * u, 59.5f * u + bob, 56.5f * u, 55.5f * u + bob)
            }
            drawPath(gentleSmile, Color(0xFF9F1239), style = smileStroke)
        }
    }

    // 13. SENIOR MUSTACHE & SMILE LINES
    if (archetype == CartoonArchetype.SENIOR_MAN) {
        // Silver mustache
        val stacheLeft = Path().apply {
            moveTo(50f * u, 52.5f * u + bob)
            cubicTo(46f * u, 52f * u + bob, 41f * u, 54f * u + bob, 41f * u, 56f * u + bob)
            cubicTo(44f * u, 57f * u + bob, 48f * u, 55f * u + bob, 50f * u, 53.5f * u + bob)
            close()
        }
        val stacheRight = Path().apply {
            moveTo(50f * u, 52.5f * u + bob)
            cubicTo(54f * u, 52f * u + bob, 59f * u, 54f * u + bob, 59f * u, 56f * u + bob)
            cubicTo(56f * u, 57f * u + bob, 52f * u, 55f * u + bob, 50f * u, 53.5f * u + bob)
            close()
        }
        drawPath(stacheLeft, Color(0xFFCBD5E1))
        drawPath(stacheRight, Color(0xFFCBD5E1))
    }

    // Gentle smile lines (crows feet) for seniors
    if (archetype == CartoonArchetype.SENIOR_MAN || archetype == CartoonArchetype.SENIOR_WOMAN) {
        val crinkleStroke = Stroke(width = 1.0f * u, cap = StrokeCap.Round)
        drawLine(skinShadow, Offset(34f * u, 43f * u + bob), Offset(32f * u, 42f * u + bob), strokeWidth = 1.0f * u, cap = StrokeCap.Round)
        drawLine(skinShadow, Offset(34f * u, 45f * u + bob), Offset(31.5f * u, 45.5f * u + bob), strokeWidth = 1.0f * u, cap = StrokeCap.Round)
        drawLine(skinShadow, Offset(66f * u, 43f * u + bob), Offset(68f * u, 42f * u + bob), strokeWidth = 1.0f * u, cap = StrokeCap.Round)
        drawLine(skinShadow, Offset(66f * u, 45f * u + bob), Offset(68.5f * u, 45.5f * u + bob), strokeWidth = 1.0f * u, cap = StrokeCap.Round)
    }

    // 14. SPECTACLES (for Senior Man & Senior Woman)
    if (archetype == CartoonArchetype.SENIOR_MAN || archetype == CartoonArchetype.SENIOR_WOMAN) {
        val frameColor = if (archetype == CartoonArchetype.SENIOR_MAN) Color(0xFF1E1B4B) else Color(0xFF9333EA)
        val glassFrameStroke = Stroke(width = 1.6f * u)

        // Left Rim
        drawOval(
            color = frameColor,
            topLeft = Offset(34.5f * u, 38.5f * u + bob),
            size = Size(13f * u, 12f * u),
            style = glassFrameStroke
        )
        // Right Rim
        drawOval(
            color = frameColor,
            topLeft = Offset(52.5f * u, 38.5f * u + bob),
            size = Size(13f * u, 12f * u),
            style = glassFrameStroke
        )
        // Bridge across nose
        drawLine(
            color = frameColor,
            start = Offset(47.5f * u, 44f * u + bob),
            end = Offset(52.5f * u, 44f * u + bob),
            strokeWidth = 1.6f * u,
            cap = StrokeCap.Round
        )
        // Lens reflection shine glint
        drawLine(
            color = Color.White.copy(alpha = 0.35f),
            start = Offset(37f * u, 40f * u + bob),
            end = Offset(43f * u, 47f * u + bob),
            strokeWidth = 1.2f * u,
            cap = StrokeCap.Round
        )
    }

    // 15. FRONT HAIR & HEAD STYLING (Rich Cartoon Archetypes)
    when (archetype) {
        CartoonArchetype.YOUNG_BOY -> {
            // Cool modern spiky textured hair
            val boyHair = Path().apply {
                moveTo(26f * u, 42f * u + bob)
                cubicTo(20f * u, 24f * u + bob, 38f * u, 15f * u + bob, 50f * u, 16f * u + bob)
                cubicTo(62f * u, 15f * u + bob, 80f * u, 24f * u + bob, 74f * u, 42f * u + bob)
                // Front bangs & dynamic spikes
                lineTo(71f * u, 35f * u + bob)
                lineTo(64f * u, 38f * u + bob)
                lineTo(58f * u, 30f * u + bob)
                lineTo(52f * u, 37f * u + bob)
                lineTo(45f * u, 29f * u + bob)
                lineTo(40f * u, 36f * u + bob)
                lineTo(34f * u, 33f * u + bob)
                lineTo(29f * u, 38f * u + bob)
                close()
            }
            drawPath(boyHair, Color(0xFF1C1917))
            // Hair highlight
            drawCircle(Color(0xFF44403C), radius = 3.5f * u, center = Offset(48f * u, 20f * u + bob))
        }

        CartoonArchetype.YOUNG_GIRL -> {
            // Cute rounded fringe bangs + flower clip
            val girlBangs = Path().apply {
                moveTo(28f * u, 38f * u + bob)
                cubicTo(24f * u, 22f * u + bob, 40f * u, 16f * u + bob, 50f * u, 16f * u + bob)
                cubicTo(60f * u, 16f * u + bob, 76f * u, 22f * u + bob, 72f * u, 38f * u + bob)
                // Rounded bangs
                cubicTo(64f * u, 32f * u + bob, 56f * u, 32f * u + bob, 50f * u, 35f * u + bob)
                cubicTo(44f * u, 32f * u + bob, 36f * u, 32f * u + bob, 28f * u, 38f * u + bob)
                close()
            }
            drawPath(girlBangs, Color(0xFF3F1D11))
            // Cute hair flower clip in Medical Violet & Pearl
            drawCircle(Color(0xFFC084FC), radius = 2.8f * u, center = Offset(32f * u, 26f * u + bob))
            drawCircle(Color(0xFFFAF5FF), radius = 1.3f * u, center = Offset(32f * u, 26f * u + bob))
        }

        CartoonArchetype.ADULT_MAN -> {
            // Sharp gentleman side-parted pompadour
            val manHair = Path().apply {
                moveTo(27f * u, 38f * u + bob)
                cubicTo(23f * u, 20f * u + bob, 42f * u, 14f * u + bob, 52f * u, 15f * u + bob)
                cubicTo(68f * u, 16f * u + bob, 77f * u, 24f * u + bob, 73f * u, 38f * u + bob)
                // Side part sweep
                lineTo(70f * u, 33f * u + bob)
                cubicTo(62f * u, 28f * u + bob, 48f * u, 28f * u + bob, 33f * u, 34f * u + bob)
                close()
            }
            drawPath(manHair, Color(0xFF18181B))
            // Glossy hair sheen
            val sheenPath = Path().apply {
                moveTo(38f * u, 22f * u + bob)
                cubicTo(46f * u, 19f * u + bob, 56f * u, 19f * u + bob, 64f * u, 23f * u + bob)
            }
            drawPath(sheenPath, Color(0xFF3F3F46), style = Stroke(width = 1.8f * u, cap = StrokeCap.Round))
        }

        CartoonArchetype.ADULT_WOMAN -> {
            // Elegant voluminous wavy bob framing face
            val womanHair = Path().apply {
                moveTo(28f * u, 38f * u + bob)
                cubicTo(23f * u, 18f * u + bob, 42f * u, 14f * u + bob, 52f * u, 15f * u + bob)
                cubicTo(68f * u, 15f * u + bob, 77f * u, 22f * u + bob, 72f * u, 38f * u + bob)
                // Flowing side sweep
                cubicTo(65f * u, 30f * u + bob, 52f * u, 27f * u + bob, 38f * u, 33f * u + bob)
                close()
            }
            drawPath(womanHair, Color(0xFF261814))
            // Hair highlight
            drawCircle(Color(0xFF52332A), radius = 3.5f * u, center = Offset(52f * u, 19f * u + bob))
        }

        CartoonArchetype.SENIOR_MAN -> {
            // Distinguished silver-slate combed side hair
            val seniorHair = Path().apply {
                moveTo(27f * u, 42f * u + bob)
                cubicTo(23f * u, 26f * u + bob, 32f * u, 20f * u + bob, 38f * u, 24f * u + bob)
                lineTo(34f * u, 34f * u + bob)
                close()
            }
            val seniorHairRight = Path().apply {
                moveTo(73f * u, 42f * u + bob)
                cubicTo(77f * u, 26f * u + bob, 68f * u, 20f * u + bob, 62f * u, 24f * u + bob)
                lineTo(66f * u, 34f * u + bob)
                close()
            }
            val crownHair = Path().apply {
                moveTo(36f * u, 22f * u + bob)
                cubicTo(44f * u, 17f * u + bob, 56f * u, 17f * u + bob, 64f * u, 22f * u + bob)
            }
            drawPath(seniorHair, Color(0xFFCBD5E1))
            drawPath(seniorHairRight, Color(0xFFCBD5E1))
            drawPath(crownHair, Color(0xFF94A3B8), style = Stroke(width = 2.5f * u, cap = StrokeCap.Round))
        }

        CartoonArchetype.SENIOR_WOMAN -> {
            // Soft elegant silver-white coiffed curly hair
            val seniorWomanHair = Path().apply {
                moveTo(26f * u, 42f * u + bob)
                cubicTo(18f * u, 24f * u + bob, 34f * u, 13f * u + bob, 50f * u, 13f * u + bob)
                cubicTo(66f * u, 13f * u + bob, 82f * u, 24f * u + bob, 74f * u, 42f * u + bob)
                // Soft curly fringe
                cubicTo(66f * u, 32f * u + bob, 58f * u, 30f * u + bob, 50f * u, 32f * u + bob)
                cubicTo(42f * u, 30f * u + bob, 34f * u, 32f * u + bob, 26f * u, 42f * u + bob)
                close()
            }
            drawPath(seniorWomanHair, Color(0xFFE2E8F0))
            // Silver-white texture strokes
            drawCircle(Color.White, radius = 4f * u, center = Offset(50f * u, 18f * u + bob))
            drawCircle(Color.White, radius = 3.5f * u, center = Offset(38f * u, 22f * u + bob))
            drawCircle(Color.White, radius = 3.5f * u, center = Offset(62f * u, 22f * u + bob))
        }

        CartoonArchetype.NEUTRAL -> {
            // DiaWell Smart Headset / Health headphones
            val headsetBand = Path().apply {
                moveTo(23f * u, 46f * u + bob)
                cubicTo(20f * u, 18f * u + bob, 80f * u, 18f * u + bob, 77f * u, 46f * u + bob)
            }
            drawPath(headsetBand, Color(0xFF1E1B4B), style = Stroke(width = 3.5f * u, cap = StrokeCap.Round))
            // Headphone Ear Cushions in Medical Violet
            drawOval(
                color = Color(0xFF7E22CE),
                topLeft = Offset(20f * u, 40f * u + bob),
                size = Size(6f * u, 12f * u)
            )
            drawOval(
                color = Color(0xFF7E22CE),
                topLeft = Offset(74f * u, 40f * u + bob),
                size = Size(6f * u, 12f * u)
            )
            // Glowing Medical Violet health indicator dots
            drawCircle(Color(0xFFE879F9), radius = 1.4f * u, center = Offset(23f * u, 46f * u + bob))
            drawCircle(Color(0xFFE879F9), radius = 1.4f * u, center = Offset(77f * u, 46f * u + bob))
        }
    }

    // 16. GLOSSY HAIR CROWN SHEEN & LIQUID GLASS TOP SPECULAR REFLECTION
    val hairSheen = Path().apply {
        moveTo(35f * u, 21f * u + bob)
        cubicTo(43f * u, 17.5f * u + bob, 55f * u, 17.5f * u + bob, 63f * u, 21.5f * u + bob)
    }
    drawPath(
        path = hairSheen,
        color = Color.White.copy(alpha = 0.22f),
        style = Stroke(width = 2.0f * u, cap = StrokeCap.Round)
    )

    // Top-left Liquid Glass specular crescent reflection
    val glassReflection = Path().apply {
        moveTo(16f * u, 22f * u)
        cubicTo(28f * u, 6f * u, 62f * u, 4f * u, 80f * u, 16f * u)
        cubicTo(62f * u, 10f * u, 32f * u, 12f * u, 16f * u, 22f * u)
        close()
    }
    drawPath(
        path = glassReflection,
        brush = Brush.verticalGradient(
            colors = listOf(Color.White.copy(alpha = 0.24f), Color.Transparent),
            startY = 4f * u,
            endY = 24f * u
        )
    )
}
