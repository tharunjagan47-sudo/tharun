-- DiaWell Empty Schema DDL (No PII)

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `activity_type` varchar(50) NOT NULL,
  `icon` varchar(20) DEFAULT '?‍♂️',
  `duration_mins` int(11) NOT NULL,
  `distance_km` decimal(5,2) DEFAULT 0.00,
  `calories_kcal` int(11) NOT NULL,
  `glucose_before` decimal(5,2) DEFAULT NULL,
  `glucose_after` decimal(5,2) DEFAULT NULL,
  `activity_date` date NOT NULL,
  `activity_time` time NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_activity_user_date` (`user_id`,`activity_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `ai_chat_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `sender` varchar(10) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_chat_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `food_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `category` varchar(50) NOT NULL,
  `diet_type` varchar(50) NOT NULL,
  `portion` varchar(100) NOT NULL,
  `calories` int(11) NOT NULL,
  `carbs_g` decimal(5,1) NOT NULL,
  `protein_g` decimal(5,1) NOT NULL,
  `fat_g` decimal(5,1) NOT NULL,
  `fiber_g` decimal(5,1) DEFAULT 0.0,
  `glycemic_index` varchar(20) DEFAULT 'Low',
  `icon` varchar(20) DEFAULT '?',
  `ingredients` text DEFAULT NULL,
  `health_benefits` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_food_cat_diet` (`category`,`diet_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `food_logs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `meal_category` varchar(50) NOT NULL,
  `food_name` varchar(150) NOT NULL,
  `portion` varchar(100) NOT NULL,
  `calories` int(11) NOT NULL,
  `carbs_g` decimal(5,1) DEFAULT 0.0,
  `protein_g` decimal(5,1) DEFAULT 0.0,
  `fat_g` decimal(5,1) DEFAULT 0.0,
  `log_date` date NOT NULL,
  `log_time` time NOT NULL,
  `icon` varchar(20) DEFAULT '?',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_food_log_user_date` (`user_id`,`log_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `food_preferences` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `preferred_diet` varchar(50) DEFAULT NULL COMMENT 'Vegetarian, Non-Vegetarian, Vegan',
  `allergies` text DEFAULT NULL COMMENT 'JSON array of food allergies e.g. ["Nuts", "Milk"]',
  `preferred_styles` text DEFAULT NULL COMMENT 'JSON array of preferred styles e.g. ["Whole grains", "Vegetables"]',
  `foods_to_avoid` text DEFAULT NULL COMMENT 'Optional free-text note for foods to avoid',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `glucose_readings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `glucose_value` decimal(5,2) NOT NULL,
  `reading_type` varchar(50) NOT NULL,
  `reading_date` date NOT NULL,
  `reading_time` time NOT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_glucose_user_date` (`user_id`,`reading_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `health_preferences` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `blood_group` varchar(10) DEFAULT NULL,
  `health_focus` varchar(100) DEFAULT NULL COMMENT 'Glucose Control, Weight Management, Hba1c Reduction, Active Energy & Fitness',
  `dietary_preferences` text DEFAULT NULL COMMENT 'JSON array of selected diets e.g. ["Non-Vegetarian", "Low-Carb / Keto"]',
  `allergies` text DEFAULT NULL COMMENT 'JSON array of allergies e.g. ["Nuts", "Lactose / Dairy"]',
  `activity_level` varchar(100) DEFAULT NULL COMMENT 'Sedentary, Light Exercise, Moderate, Active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `medications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `dose` varchar(100) NOT NULL,
  `reminder_time` time NOT NULL,
  `reminder_date` date NOT NULL,
  `timing` varchar(50) DEFAULT 'After Meal',
  `frequency` varchar(50) DEFAULT 'Daily',
  `status` varchar(20) DEFAULT 'Upcoming',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `therapeutic_class` varchar(100) DEFAULT NULL,
  `manufacturer` varchar(150) DEFAULT NULL,
  `primary_ingredient` varchar(150) DEFAULT NULL,
  `packaging` varchar(100) DEFAULT NULL,
  `dosage_form` varchar(50) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_meds_user_date` (`user_id`,`reminder_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `notification_preferences` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `medication_reminders` tinyint(1) DEFAULT 1,
  `meal_logging_reminders` tinyint(1) DEFAULT 1,
  `glucose_checkins` tinyint(1) DEFAULT 1,
  `weekly_report_alerts` tinyint(1) DEFAULT 1,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `body` text NOT NULL,
  `notification_type` varchar(50) DEFAULT 'general',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_notif_user` (`user_id`,`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `user_fcm_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `fcm_token` varchar(255) NOT NULL,
  `device_type` varchar(50) DEFAULT 'Android',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `fcm_token` (`fcm_token`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gender` varchar(20) DEFAULT 'Male',
  `blood_group` varchar(10) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `diabetes_type` varchar(30) DEFAULT NULL,
  `age` tinyint(3) unsigned DEFAULT NULL,
  `height_cm` decimal(5,2) DEFAULT NULL,
  `weight_kg` decimal(5,2) DEFAULT NULL,
  `profile_photo` varchar(255) DEFAULT NULL,
  `current_glucose_mg_dl` decimal(5,2) DEFAULT NULL,
  `target_glucose_mg_dl` decimal(5,2) DEFAULT NULL,
  `target_fasting_glucose` int(11) DEFAULT 100,
  `target_postmeal_glucose` int(11) DEFAULT 140,
  `profile_pic` longtext DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4;

