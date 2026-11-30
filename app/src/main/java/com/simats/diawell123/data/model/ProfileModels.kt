package com.simats.diawell123.data.model

import com.google.gson.annotations.JsonAdapter
import com.google.gson.annotations.SerializedName
import com.simats.diawell123.util.FlexibleStringListAdapter

/**
 * Profile Details (editprofile.php GET)
 */
data class ProfileDetailsResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: ProfileData? = null
)

data class ProfileData(
    @SerializedName("user_id")
    val userId: Int = 0,

    @SerializedName("full_name")
    val fullName: String = "",

    @SerializedName("email")
    val email: String = "",

    @SerializedName("phone")
    val phone: String? = null,

    @SerializedName("gender")
    val gender: String? = null,

    @SerializedName("blood_group")
    val bloodGroup: String? = null,

    @SerializedName("diabetes_type")
    val diabetesType: String = "Type 2",

    @SerializedName("age")
    val age: Int? = null,

    @SerializedName("height_cm")
    val heightCm: Float? = null,

    @SerializedName("weight_kg")
    val weightKg: Float? = null,

    @SerializedName("target_fasting_glucose")
    val targetFastingGlucose: Int? = 100,

    @SerializedName("target_postmeal_glucose")
    val targetPostmealGlucose: Int? = 140,

    @SerializedName("profile_photo")
    val profilePhoto: String? = null,

    @SerializedName("profile_photo_url")
    val profilePhotoUrl: String? = null,

    @SerializedName("profile_pic")
    val profilePic: String? = null,

    @SerializedName("current_glucose_mg_dl")
    val currentGlucoseMgDl: Float? = null,

    @SerializedName("target_glucose_mg_dl")
    val targetGlucoseMgDl: Float? = null
)

/**
 * Update Personal Profile (editprofile.php POST)
 */
data class UpdateProfileRequest(
    @SerializedName("full_name")
    val fullName: String,

    @SerializedName("email")
    val email: String,

    @SerializedName("phone")
    val phone: String? = null,

    @SerializedName("gender")
    val gender: String? = null,

    @SerializedName("blood_group")
    val bloodGroup: String? = null,

    @SerializedName("diabetes_type")
    val diabetesType: String,

    @SerializedName("age")
    val age: Int? = null,

    @SerializedName("height_cm")
    val heightCm: Float? = null,

    @SerializedName("weight_kg")
    val weightKg: Float? = null,

    @SerializedName("target_fasting_glucose")
    val targetFastingGlucose: Int? = null,

    @SerializedName("target_postmeal_glucose")
    val targetPostmealGlucose: Int? = null
)

data class UpdateProfileResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: ProfileData? = null
)

/**
 * Patient Details (patientdetails.php POST)
 */
data class PatientDetailsRequest(
    @SerializedName("user_id")
    val userId: Int? = null,

    @SerializedName("diabetes_type")
    val diabetesType: String = "Type 2",

    @SerializedName("gender")
    val gender: String? = null,

    @SerializedName("age")
    val age: Int? = null,

    @SerializedName("height_cm")
    val heightCm: Float? = null,

    @SerializedName("weight_kg")
    val weightKg: Float? = null,

    @SerializedName("current_glucose_mg_dl")
    val currentGlucoseMgDl: Float? = null,

    @SerializedName("target_glucose_mg_dl")
    val targetGlucoseMgDl: Float? = null
)

data class PatientDetailsResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: ProfileData? = null
)

/**
 * Health Preferences (healthpreferences.php POST)
 */
data class HealthPreferencesRequest(
    @SerializedName("user_id")
    val userId: Int? = null,

    @SerializedName("blood_group")
    val bloodGroup: String? = null,

    @SerializedName("health_focus")
    val healthFocus: String? = null,

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("dietary_preferences")
    val dietaryPreferences: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("allergies")
    val allergies: List<String> = emptyList(),

    @SerializedName("activity_level")
    val activityLevel: String? = null
)

data class HealthPreferencesResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = ""
)

/**
 * Food Preferences (foodpreferences.php GET / POST)
 */
data class FoodPreferencesResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: FoodPreferencesData? = null
)

data class FoodPreferencesData(
    @SerializedName("user_id")
    val userId: Int = 0,

    @SerializedName("preferred_diet")
    val preferredDiet: String = "Non-Vegetarian",

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("allergies")
    val allergies: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("food_allergies")
    val foodAllergies: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("preferred_styles")
    val preferredStyles: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("preferred_foods")
    val preferredFoods: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("foods_to_avoid")
    val foodsToAvoid: List<String> = emptyList()
)

data class UpdateFoodPreferencesRequest(
    @SerializedName("preferred_diet")
    val preferredDiet: String,

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("allergies")
    val allergies: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("preferred_styles")
    val preferredStyles: List<String> = emptyList(),

    @JsonAdapter(FlexibleStringListAdapter::class)
    @SerializedName("foods_to_avoid")
    val foodsToAvoid: List<String> = emptyList()
)

/**
 * Upload Profile Photo Response
 */
data class UploadProfilePhotoResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: UploadPhotoData? = null
)

data class UploadPhotoData(
    @SerializedName("photo_path")
    val photoPath: String = "",

    @SerializedName("photo_url")
    val photoUrl: String = ""
)

/**
 * Base64 Profile Picture Sync
 */
data class UpdateProfilePicRequest(
    @SerializedName("user_id")
    val userId: Int,

    @SerializedName("profile_pic")
    val profilePic: String
)

data class UpdateProfilePicResponse(
    @SerializedName("success")
    val success: Boolean = false,

    @SerializedName("status")
    val status: String? = null,

    @SerializedName("message")
    val message: String = "",

    @SerializedName("data")
    val data: UpdateProfilePicData? = null,

    @SerializedName("profile_pic")
    val profilePic: String? = null
)

data class UpdateProfilePicData(
    @SerializedName("status")
    val status: String? = null,

    @SerializedName("user_id")
    val userId: Int? = null,

    @SerializedName("profile_pic")
    val profilePic: String? = null
)

data class RemoveProfilePhotoRequest(
    @SerializedName("user_id")
    val userId: Int,

    @SerializedName("action")
    val action: String = "remove",

    @SerializedName("remove_photo")
    val removePhoto: Boolean = true
)


