/* ==========================================================
   Toritex-Flow checkout (Paddle)

   Every "Buy" button on the Toritex-Flow pages carries
   data-plan="individual", data-plan="studio5" or data-plan="studio15"
   and is wired up here.

   Toritex-Flow is a separate product in Paddle, so it needs its own
   price IDs. Until they are filled in, the buttons keep their normal
   href (a mail link) and no checkout opens.

   TO GO LIVE, change only the CONFIG block below:
     1. prices:      the Toritex-Flow price IDs from Paddle (pri_...)
     2. environment: "sandbox" -> "production"
     3. token:       the live client-side token from Paddle (starts with "live_")
   The client-side token is meant to be public. Never put an API key
   or any secret in this file.
==========================================================*/

(function () {
    "use strict";

    var CONFIG = {
        environment: "sandbox",
        token: "test_ceb9d50e015fbc59001cefbaf47",
        prices: {
            individual: "",
            studio5: "",
            studio15: ""
        }
    };

    function init() {
        if (!window.Paddle) { return; }

        if (CONFIG.environment === "sandbox") {
            window.Paddle.Environment.set("sandbox");
        }
        window.Paddle.Initialize({ token: CONFIG.token });

        var buttons = document.querySelectorAll("[data-plan]");
        Array.prototype.forEach.call(buttons, function (button) {
            button.addEventListener("click", function (event) {
                var priceId = CONFIG.prices[button.getAttribute("data-plan")];
                if (!priceId) { return; }

                event.preventDefault();
                window.Paddle.Checkout.open({
                    items: [{ priceId: priceId, quantity: 1 }]
                });
            });
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
