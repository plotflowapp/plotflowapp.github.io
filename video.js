/* ==========================================================
   Click-to-play YouTube block

   Nothing is requested from YouTube or Google while the page loads.
   The player (youtube-nocookie.com) is created only after the visitor
   clicks the cover. Without JavaScript the cover is a normal link to
   the video on YouTube.
==========================================================*/

(function () {
    "use strict";

    function start(facade) {
        var id = facade.getAttribute("data-yt");
        if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) { return; }

        var frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + id +
            "?autoplay=1&rel=0&modestbranding=1";
        frame.title = facade.getAttribute("data-title") || "Video";
        frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.setAttribute("allowfullscreen", "");

        facade.appendChild(frame);
        facade.removeAttribute("href");
        facade.removeAttribute("aria-label");
        frame.focus();
    }

    document.addEventListener("click", function (event) {
        var facade = event.target && event.target.closest
            ? event.target.closest(".yt-facade")
            : null;
        if (!facade || facade.querySelector("iframe")) { return; }
        event.preventDefault();
        start(facade);
    });
})();
