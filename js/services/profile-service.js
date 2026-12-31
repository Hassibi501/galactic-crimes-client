let profileService;

class ProfileService {
  fieldRules = [
    { id: "firstName", label: "First Name", max: 50 },
    { id: "lastName", label: "Last Name", max: 50 },
    { id: "phone", label: "Phone", max: 20 },
    { id: "email", label: "Email", max: 200, isEmail: true },
    { id: "address", label: "Address", max: 200 },
    { id: "city", label: "City", max: 50 },
    { id: "state", label: "State", max: 50 },
    { id: "zip", label: "Zip", max: 20 },
  ];

  loadProfile() {
    if (!userService.isLoggedIn()) {
      showLoginForm();
      return Promise.resolve();
    }

    const url = `${config.baseUrl}/profile`;

    return axios
      .get(url)
      .then((response) => {
        return templateBuilder.build("profile", response.data, "main");
      })
      .catch(() => {
        const data = {
          error: "Load profile failed.",
        };

        templateBuilder.append("error", data, "errors");
      });
  }

  showProfileError(message) {
    const errorBox = document.getElementById("profile-error");
    if (!errorBox) return;

    if (message) {
      errorBox.innerText = message;
      errorBox.classList.remove("d-none");
    } else {
      errorBox.innerText = "";
      errorBox.classList.add("d-none");
    }
  }

  validateProfile(profile) {
    const errors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    this.fieldRules.forEach((rule) => {
      const rawValue = profile[rule.id];
      const value = typeof rawValue === "string" ? rawValue.trim() : "";

      if (value.length === 0) {
        errors[rule.id] = `${rule.label} is required.`;
      } else if (value.length > rule.max) {
        errors[rule.id] =
          `${rule.label} must be ${rule.max} characters or fewer.`;
      } else if (rule.isEmail && !emailPattern.test(value)) {
        errors[rule.id] = "Please enter a valid email address.";
      }
    });

    this.fieldRules.forEach((rule) => {
      const input = document.getElementById(rule.id);
      const feedback = document.getElementById(`${rule.id}-error`);
      if (!input || !feedback) return;

      if (errors[rule.id]) {
        input.classList.add("is-invalid");
        feedback.innerText = errors[rule.id];
      } else {
        input.classList.remove("is-invalid");
        feedback.innerText = "";
      }
    });

    return Object.keys(errors).length === 0;
  }

  updateProfile(profile) {
    this.showProfileError("");

    if (!this.validateProfile(profile)) {
      return Promise.resolve(false);
    }

    const saveBtn = document.getElementById("profile-save-btn");
    if (saveBtn) saveBtn.disabled = true;

    const url = `${config.baseUrl}/profile`;

    return axios
      .put(url, profile)
      .then(() => {
        const data = {
          message: "The profile has been updated.",
        };

        templateBuilder.append("message", data, "errors");
        return true;
      })
      .catch((error) => {
        const status = error && error.response ? error.response.status : null;
        const message =
          status === 400
            ? "Profile update rejected. Make sure all 8 fields are filled out with a valid email and within length limits."
            : "Save profile failed.";

        this.showProfileError(message);
        return false;
      })
      .finally(() => {
        if (saveBtn) saveBtn.disabled = false;
      });
  }
}

profileService = new ProfileService();
