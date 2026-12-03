import React, { useEffect, useState } from "react";
import { useBackgroundAnimations } from "../utils/backgroundAnimations.js";
import { COPYRIGHT, PARTNERS, partnerLogo } from "../shared/brand/partners.js";
import {
  compactValidationErrors,
  sanitizeIdentifier,
  sanitizeSecret,
  validateLoginPassword,
  validateRequiredIdentifier,
} from "../utils/inputSecurity.js";

const loginBackgroundVideo = import.meta.env.BASE_URL + "site_videos/background.mp4";
// A WebM copy, when there is one, plays in every browser (some cannot play the
// MP4's H.264): offered first; a missing file just falls through to the MP4.
const loginBackgroundWebm = import.meta.env.BASE_URL + "site_videos/background.webm";
const fallbackLoginBackgroundVideo = `${import.meta.env.BASE_URL}site_videos/background.mp4`;
const loginBackgroundImage = import.meta.env.BASE_URL + "site_images/Linkx_background_basic.webp";
const fallbackLoginBackgroundImage = `${import.meta.env.BASE_URL}site_images/Linkx_background_basic.webp`;
const loginLogo = import.meta.env.BASE_URL + "site_images/Linkx square Icon (256x256).png";
const genericLoginError = "Unable to sign in at this time. Please try again later.";

// onContinueDefault: with auto-login on, the way back to the default account.
export default function LoginPage({ onLogin, ssoError = "", isSsoAuthenticating = false, onContinueDefault = null }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const videoRef = React.useRef(null);
  const [videoSrc, setVideoSrc] = useState(loginBackgroundVideo);
  const [isVideoUnavailable, setIsVideoUnavailable] = useState(false);
  const [imageSrc, setImageSrc] = useState(loginBackgroundImage);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  // The video fades in over the image once it really plays.
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const { areBackgroundAnimationsEnabled } = useBackgroundAnimations();

  // Chrome plays a video by itself only when it is muted, and React does not
  // always set `muted` before the first try: set it here. A play still refused
  // starts on the first click or key press on the page (2026-12-02).
  const playBackgroundVideo = (videoElement = videoRef.current) => {
    if (!videoElement?.play) return;
    videoElement.muted = true;
    videoElement.defaultMuted = true;
    videoElement.playsInline = true;
    videoElement.play().catch(() => {
      const resume = () => {
        window.removeEventListener('pointerdown', resume, true);
        window.removeEventListener('keydown', resume, true);
        if (videoElement.isConnected) videoElement.play?.().catch(() => {});
      };
      window.addEventListener('pointerdown', resume, true);
      window.addEventListener('keydown', resume, true);
    });
  };

  // The fallback address is tried once; where it is the same address (the app
  // served at /), there is nothing else to try: no video, the image stays.
  const handleVideoError = (event) => {
    // A <source> that fails is passed up to the <video>'s handler too: only
    // the video's own error, or the last source's (the MP4), means no video.
    // The optional WebM missing is not one (2026-12-02).
    const target = event?.target;
    if (target && target !== event.currentTarget && target.tagName === 'SOURCE' && target.getAttribute('type') !== 'video/mp4') return;
    if (target && target === event.currentTarget && target.tagName === 'VIDEO' && !target.error) return;
    // The MP4 source's failure reaches both handlers: said once.
    if (target && target !== event.currentTarget && target.tagName === 'SOURCE') return;
    if (videoSrc === loginBackgroundVideo && fallbackLoginBackgroundVideo !== loginBackgroundVideo) {
      setVideoSrc(fallbackLoginBackgroundVideo);
      return;
    }
    // Said in the console, so a video that does not play can be told why.
    const media = videoRef.current;
    console.warn('[sign-in] background video not played', {
      src: videoSrc,
      on: event?.currentTarget?.tagName?.toLowerCase() || '',
      mediaError: media?.error ? { code: media.error.code, message: media.error.message } : null,
      canPlayMp4: media?.canPlayType?.('video/mp4; codecs="avc1.42E01E"') || '',
    });
    setIsVideoUnavailable(true);
  };

  const handleImageError = () => {
    if (imageSrc === loginBackgroundImage) {
      setIsImageLoaded(false);
      setImageSrc(fallbackLoginBackgroundImage);
    }
  };

  useEffect(() => {
    setIsVideoPlaying(false);
    if (!areBackgroundAnimationsEnabled) return;
    setIsVideoUnavailable(false);
    setVideoSrc(loginBackgroundVideo);
    videoRef.current?.load?.();
    playBackgroundVideo();
  }, [areBackgroundAnimationsEnabled]);


  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanUsername = sanitizeIdentifier(username, { maxLength: 120 }).trim();
    const cleanPassword = sanitizeSecret(password, { maxLength: 256 });
    const validationError = compactValidationErrors(
      validateRequiredIdentifier(cleanUsername, "Username", { minLength: 3, maxLength: 120 }),
      validateLoginPassword(cleanPassword),
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      await onLogin(cleanUsername, cleanPassword);
    } catch {
      setError(genericLoginError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="linkx_login_shell">
      {/* The still image is always there; with background animations on, the
          video plays over it and fades in once it really plays, so the page
          is never blank while the video loads (2026-12-02). */}
      <img
        key={imageSrc}
        className={`linkx_login_video linkx_login_image${isImageLoaded ? " is-loaded" : ""}`}
        src={imageSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        loading="eager"
        onLoad={() => setIsImageLoaded(true)}
        onError={handleImageError}
      />
      {areBackgroundAnimationsEnabled && !isVideoUnavailable ? (
        <video
          key={videoSrc}
          ref={videoRef}
          className={`linkx_login_video linkx_login_motion${isVideoPlaying ? " is-playing" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={(event) => playBackgroundVideo(event.currentTarget)}
          onCanPlay={(event) => playBackgroundVideo(event.currentTarget)}
          onPlaying={() => setIsVideoPlaying(true)}
          onError={handleVideoError}
        >
          {/* A source the browser cannot play fails on the <source>, not the
              <video>: the last one's failure means no video here, and the
              still image stays (2026-12-02). */}
          <source src={loginBackgroundWebm} type="video/webm" />
          <source src={videoSrc} type="video/mp4" onError={handleVideoError} />
        </video>
      ) : null}
      <div className="linkx_login_overlay" aria-hidden="true" />
      <div className="linkx_login_content">
      <section className="linkx_login_panel" aria-label="Login">
        <div className="linkx_login_brand">
          <div className="linkx_login_brand_mark">
            <img className="linkx_login_brand_logo" src={loginLogo} alt="Linkx logo" />
            <span>Linkx</span>
          </div>
          <small>Web Analyzer</small>
        </div>
        <form className="linkx_login_form" onSubmit={handleSubmit} noValidate>
          <label>
            Username
            <input
              type="text"
              value={username}
              autoComplete="username"
              maxLength={120}
              aria-invalid={!!error}
              onChange={(event) => setUsername(sanitizeIdentifier(event.target.value, { maxLength: 120 }))}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              maxLength={256}
              aria-invalid={!!error}
              onChange={(event) => setPassword(sanitizeSecret(event.target.value, { maxLength: 256 }))}
              required
            />
          </label>
          {(error || ssoError) && <div className="linkx_login_error" role="alert">{error || ssoError}</div>}
          <button type="submit" disabled={isSubmitting || isSsoAuthenticating}>
            {isSsoAuthenticating ? "Completing SSO…" : isSubmitting ? "Signing in…" : "Sign in"}
          </button>
          {onContinueDefault ? (
            <>
              <p className="linkx_login_note">You are signed out. Sign in with your own username and password, or continue with the default account.</p>
              <button type="button" className="linkx_login_secondary" disabled={isSubmitting} onClick={onContinueDefault}>Continue with the default account</button>
            </>
          ) : null}
        </form>
      </section>
      </div>
      <footer className="linkx_login_footer" aria-label="Login footer">
        {/* The institutions behind Linkx: their logos carry their names. */}
        <div className="linkx_login_partners">
          {PARTNERS.map((partner) => {
            const logo = partnerLogo(partner, "wide");
            return logo.letters
              ? <span key={partner.id} className={`linkx_login_partner is-letters is-${partner.id}`} role="img" aria-label={partner.name} title={partner.name}>{logo.letters}</span>
              : <img key={partner.id} className={`linkx_login_partner is-${partner.id}`} src={logo.src} alt={partner.name} title={partner.name} />;
          })}
        </div>
        <p>{COPYRIGHT} Unauthorized access is prohibited and may be monitored.</p>
      </footer>
    </main>
  );
}
