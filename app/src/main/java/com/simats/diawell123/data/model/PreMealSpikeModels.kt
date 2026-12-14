package com.simats.diawell123.data.model

import com.google.gson.annotations.SerializedName

data class PreMealVisionResponse(
    @SerializedName("is_food")
    val isFood: Boolean? = null,

    @SerializedName("food_items")
    val foodItems: String? = null,

    @SerializedName("calories")
    val calories: Float? = null,

    @SerializedName("carbs_g")
    val carbsG: Float? = null,

    @SerializedName("fiber_g")
    val fiberG: Float? = null,

    @SerializedName("net_carbs_g")
    val netCarbsG: Float? = null,

    @SerializedName("protein_g")
    val proteinG: Float? = null,

    @SerializedName("fat_g")
    val fatG: Float? = null,

    @SerializedName("gi_tier")
    val giTier: Int? = null,

    @SerializedName("desi_plate_swap")
    val desiPlateSwap: String? = null,

    @SerializedName("simulation_data")
    val simulationData: PreMealSimulationData? = null
)

data class PreMealSimulationResponse(
    @SerializedName("success")
    val success: Boolean? = null,

    @SerializedName("message")
    val message: String? = null,

    @SerializedName("data")
    val data: PreMealSimulationData? = null
)

data class PreMealSimulationData(
    @SerializedName("user_id")
    val userId: Int? = null,

    @SerializedName("simulation")
    val simulation: PreMealSimulationResult? = null
)

data class PreMealSimulationResult(
    @SerializedName("algorithm")
    val algorithm: String? = null,

    @SerializedName("baseline_glucose")
    val baselineGlucose: Float? = null,

    @SerializedName("safe_ceiling")
    val safeCeiling: Float? = null,

    @SerializedName("projected_peak_as_is")
    val projectedPeakAsIs: Float? = null,

    @SerializedName("required_walk_mins")
    val requiredWalkMins: Int? = null,

    @SerializedName("projected_peak_after_walk")
    val projectedPeakAfterWalk: Float? = null,

    @SerializedName("needs_portion_swap_also")
    val needsPortionSwapAlso: Boolean? = null,

    @SerializedName("projected_peak_swap_plus_15m_walk")
    val projectedPeakSwapPlus15mWalk: Float? = null,

    @SerializedName("estimated_steps")
    val estimatedSteps: Int? = null,

    @SerializedName("estimated_calories_burned")
    val estimatedCaloriesBurned: Int? = null,

    @SerializedName("risk_tier")
    val riskTier: String? = null,

    @SerializedName("walk_balance_advice")
    val walkBalanceAdvice: String? = null
)

object WalkPresetBridge {
    var autoStartWalkMins: Int? = null
}
