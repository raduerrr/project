/*jslint browser */

const FORM_STORAGE_KEY = "drupalCoderForm";

function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu");

    function setOpen(isOpen) {
        menu.classList.toggle("menu--open", isOpen);
        toggle.classList.toggle("navbar__toggle--open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute(
            "aria-label",
            (
                isOpen
                ? "Закрыть меню"
                : "Открыть меню"
            )
        );
    }

    toggle.addEventListener("click", function () {
        setOpen(!menu.classList.contains("menu--open"));
    });

    menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setOpen(false);
        });
    });
}

function initFaq() {
    const items = document.querySelectorAll(".faq__item");

    items.forEach(function (item) {
        const button = item.querySelector(".faq__question");
        button.addEventListener("click", function () {
            const wasOpen = item.classList.contains("faq__item--open");
            items.forEach(function (other) {
                other.classList.remove("faq__item--open");
            });
            if (!wasOpen) {
                item.classList.add("faq__item--open");
            }
        });
    });
}

function initReviews() {
    const slides = document.querySelectorAll(".review");
    const current = document.getElementById("review-current");
    const total = document.getElementById("review-total");
    let index = 0;

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function show(newIndex) {
        index = (newIndex + slides.length) % slides.length;
        slides.forEach(function (slide, slideIndex) {
            slide.classList.toggle("review--active", slideIndex === index);
        });
        current.textContent = pad(index + 1);
    }

    total.textContent = pad(slides.length);
    document.getElementById("review-prev").addEventListener(
        "click",
        function () {
            show(index - 1);
        }
    );
    document.getElementById("review-next").addEventListener(
        "click",
        function () {
            show(index + 1);
        }
    );
}

function initPartners() {
    document.querySelectorAll(".partners__row").forEach(function (row) {
        const items = Array.from(row.children);
        let copy;

        for (copy = 0; copy < 2; copy += 1) {
            items.forEach(function (item) {
                const clone = item.cloneNode(true);
                clone.setAttribute("aria-hidden", "true");
                row.appendChild(clone);
            });
        }
        row.classList.add("partners__row--loop");
    });
}

function initForm() {
    const form = document.getElementById("contact-form");
    const submit = document.getElementById("form-submit");
    const message = document.getElementById("form-message");
    const fields = form.querySelectorAll("input, textarea");

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "form__message form__message--" + type;
    }

    function saveFields() {
        const data = {};
        fields.forEach(function (field) {
            data[field.name] = (
                field.type === "checkbox"
                ? field.checked
                : field.value
            );
        });
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(data));
    }

    function restoreFields() {
        let data;
        try {
            data = JSON.parse(localStorage.getItem(FORM_STORAGE_KEY)) || {};
        } catch (ignore) {
            data = {};
        }
        fields.forEach(function (field) {
            if (data[field.name] === undefined) {
                return;
            }
            if (field.type === "checkbox") {
                field.checked = Boolean(data[field.name]);
            } else {
                field.value = data[field.name];
            }
        });
    }

    function validate() {
        let isValid = true;
        fields.forEach(function (field) {
            const fieldValid = field.checkValidity();
            field.classList.toggle("form__field--invalid", !fieldValid);
            if (!fieldValid) {
                isValid = false;
            }
        });
        return isValid;
    }

    restoreFields();
    form.addEventListener("input", saveFields);
    form.addEventListener("change", saveFields);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validate()) {
            showMessage(
                "Заполните обязательные поля и дайте согласие на обработку.",
                "error"
            );
            return;
        }

        submit.disabled = true;
        submit.textContent = "Отправка...";
        showMessage("", "ok");

        fetch(form.action, {
            body: JSON.stringify(Object.fromEntries(new FormData(form))),
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json"
            },
            method: "POST"
        }).then(function (response) {
            if (!response.ok) {
                throw new Error("HTTP " + response.status);
            }
            form.reset();
            localStorage.removeItem(FORM_STORAGE_KEY);
            showMessage(
                "Спасибо! Заявка отправлена, мы скоро свяжемся с вами.",
                "ok"
            );
        }).catch(function () {
            showMessage(
                "Не удалось отправить заявку. Попробуйте отправить форму еще раз.",
                "error"
            );
        }).finally(function () {
            submit.disabled = false;
            submit.textContent = "Свяжитесь с нами";
        });
    });
}

window.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initFaq();
    initReviews();
    initPartners();
    initForm();
});
