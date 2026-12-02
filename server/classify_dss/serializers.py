from rest_framework import serializers

from classify_dss.models import ClassificationRecord
from core.uploadcare import fetch_uploadcare_file, is_uploadcare_url


MAX_IMAGE_MB = 5
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


class DiseaseClassificationRequestSerializer(serializers.Serializer):
    image = serializers.ImageField(required=False, allow_null=True)
    image_url = serializers.URLField(required=False, allow_blank=True)
    text = serializers.CharField(required=False, allow_blank=True, max_length=2000)
    mode = serializers.ChoiceField(
        choices=("student", "professional", "fur_parent"), required=False, default="professional"
    )

    def validate_image(self, value):
        if value in (None, ""):
            return value
        max_size_mb = 5
        if value.size > max_size_mb * 1024 * 1024:
            raise serializers.ValidationError(
                f"Image size must be <= {max_size_mb}MB."
            )

        allowed_types = {
            "image/jpeg",
            "image/png",
            "image/webp",
        }
        content_type = getattr(value, "content_type", None)
        if content_type not in allowed_types:
            raise serializers.ValidationError(
                "Unsupported image type. Use JPEG, PNG, or WEBP."
            )

        return value

    def validate(self, attrs):
        image_url = (attrs.pop("image_url", "") or "").strip()
        if image_url and not attrs.get("image"):
            attrs["image"] = fetch_uploadcare_file(
                image_url,
                max_bytes=MAX_IMAGE_MB * 1024 * 1024,
                allowed_types=ALLOWED_IMAGE_TYPES,
                field_name="image_url",
                fallback_name="upload.jpg",
            )

        image = attrs.get("image")
        text = (attrs.get("text") or "").strip()
        if not image and not text:
            raise serializers.ValidationError(
                "Provide an image or text notes to classify."
            )
        return attrs


class DiseaseClassificationResponseSerializer(serializers.Serializer):
    # Identifies the species in the uploaded image (e.g. "dog", "cat", "horse").
    # Empty string when no animal is detected.
    animal_type = serializers.CharField(required=False, allow_blank=True)

    disease_name = serializers.CharField()
    short_description = serializers.CharField()
    clinical_diagnosis = serializers.CharField()
    possible_causes = serializers.ListField(
        child=serializers.CharField(), allow_empty=True
    )
    symptoms = serializers.ListField(
        child=serializers.CharField(), allow_empty=True
    )
    recommended_treatment = serializers.CharField()
    confidence = serializers.IntegerField(required=False, min_value=0, max_value=100)
    additional_notes = serializers.CharField(required=False, allow_blank=True)

    # Student-specific extras
    pathophysiology = serializers.CharField(required=False, allow_blank=True)
    visual_cues = serializers.ListField(
        child=serializers.CharField(), required=False, allow_empty=True
    )
    study_topics = serializers.ListField(
        child=serializers.CharField(), required=False, allow_empty=True
    )

    # Professional-specific extras
    treatment_protocol = serializers.DictField(required=False)
    escalation_criteria = serializers.ListField(
        child=serializers.CharField(), required=False, allow_empty=True
    )

    # Shared optional, can be a list of strings or list of {name, reason_excluded}
    differential_diagnoses = serializers.ListField(required=False, allow_empty=True)

    def validate_differential_diagnoses(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Must be a list.")
        if not value:
            return value
        if all(isinstance(item, str) for item in value):
            return value
        if all(
            isinstance(item, dict)
            and isinstance(item.get("name"), str)
            and isinstance(item.get("reason_excluded"), str)
            for item in value
        ):
            return value
        raise serializers.ValidationError(
            "Must be a list of strings or objects with name and reason_excluded."
        )

    def validate_treatment_protocol(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Must be an object.")
        medications = value.get("medications", [])
        dosage_notes = value.get("dosage_notes")
        duration = value.get("duration")
        if not isinstance(medications, list) or not all(
            isinstance(item, str) for item in medications
        ):
            raise serializers.ValidationError("medications must be a list of strings.")
        if not isinstance(dosage_notes, str):
            raise serializers.ValidationError("dosage_notes must be a string.")
        if not isinstance(duration, str):
            raise serializers.ValidationError("duration must be a string.")
        return value


class FurParentClassificationResponseSerializer(serializers.Serializer):
    # Identifies the species in the uploaded image (e.g. "dog", "cat", "horse").
    # Empty string when no animal is detected.
    animal_type = serializers.CharField(required=False, allow_blank=True)

    possible_condition_name = serializers.CharField()
    what_we_noticed = serializers.CharField()
    what_this_might_mean = serializers.CharField()
    signs_to_watch_for = serializers.ListField(
        child=serializers.CharField(), allow_empty=True
    )
    how_serious_does_it_look = serializers.CharField()
    what_you_can_do_right_now = serializers.ListField(
        child=serializers.CharField(), allow_empty=True
    )
    see_a_vet_because = serializers.CharField()
    urgency = serializers.ChoiceField(
        choices=(
            "routine checkup",
            "schedule soon (within a few days)",
            "go today",
            "emergency — go now",
        )
    )
    reassurance_note = serializers.CharField()
    # Added in prompt 2026-11-27. Optional so an older-shaped answer still
    # validates; the client hides the section when the list is empty.
    emergency_signs = serializers.ListField(
        child=serializers.CharField(), required=False, allow_empty=True, default=list
    )
    questions_for_vet = serializers.ListField(
        child=serializers.CharField(), required=False, allow_empty=True, default=list
    )


class ClassificationFeedbackSerializer(serializers.Serializer):
    verdict = serializers.ChoiceField(choices=ClassificationRecord.Verdict.choices)
    actual_diagnosis = serializers.CharField(
        required=False, allow_blank=True, max_length=240
    )
    confirmed_by = serializers.ChoiceField(
        choices=ClassificationRecord.ConfirmedBy.choices,
        required=False,
        allow_blank=True,
    )
    share = serializers.BooleanField(required=False, default=False)
    image_url = serializers.URLField(required=False, allow_blank=True, max_length=500)
    notes = serializers.CharField(required=False, allow_blank=True, max_length=2000)
    # Only meaningful with an "unsure" verdict: remind me once I know.
    remind_me = serializers.BooleanField(required=False, default=False)

    def validate_image_url(self, value):
        # Only the photo the user uploaded through the app, never an arbitrary link.
        if value and not is_uploadcare_url(value):
            raise serializers.ValidationError("Expected an Uploadcare CDN URL.")
        return value
