import React, { useState } from 'react';
import { useBackgroundAnimations } from '../utils/backgroundAnimations.js';
import ConfirmTitle from '../shared/components/ConfirmTitle.jsx';
import SlideToUnlock from './SlideToUnlock.jsx';

const workspaceBackgroundVideo = import.meta.env.BASE_URL + 'site_videos/background.mp4';
const fallbackWorkspaceBackgroundVideo = `${import.meta.env.BASE_URL}site_videos/background.mp4`;
const workspaceBackgroundImage = import.meta.env.BASE_URL + 'site_images/Linkx_background_basic.webp';

export default function WorkspaceLockOverlay({
  user,
  isUnlocking,
  lockMinutes = 15,
  logoutMinutes = 30,
  // 'service': locked by the Service (a 423 answer), not this page's idle
  // clock: another tab of this browser, or the Service itself.
  lockedBy = '',
  // What a sign-out would lose (Sign out now?'s list), said here because
  // notices are held while locked (owner, 2026-12-26).
  losses = [],
  // Set when the unlock was refused, just before the sign-out.
  unlockError = '',
  onUnlock,
  onLogout,
  logoSrc,
}) {
  const displayName = user?.display_name || user?.username || user?.client_id || 'Analyst';
  const avatarLetter = displayName.trim().charAt(0).toUpperCase() || 'A';
  const { areBackgroundAnimationsEnabled } = useBackgroundAnimations();
  const [videoSrc, setVideoSrc] = useState(workspaceBackgroundVideo);
  const [isVideoUnavailable, setIsVideoUnavailable] = useState(false);

  const handleVideoError = () => {
    if (videoSrc === workspaceBackgroundVideo) {
      setVideoSrc(fallbackWorkspaceBackgroundVideo);
      return;
    }
    setIsVideoUnavailable(true);
  };

  return (
    <div className="workspace_lock_overlay" role="dialog" aria-modal="true" aria-label="Workspace locked">
      {areBackgroundAnimationsEnabled && !isVideoUnavailable ? (
        <video
          key={videoSrc}
          className="workspace_lock_media workspace_lock_media_video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={handleVideoError}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      ) : (
        <img
          className="workspace_lock_media workspace_lock_media_image"
          src={workspaceBackgroundImage}
          alt=""
          aria-hidden="true"
        />
      )}
      <div className="workspace_lock_scene_overlay" aria-hidden="true" />

      {/* The confirmation box's look (owner's request 2026-11-30): title with
          its icon, what it says, and its actions in the footer. The
          workspace stays hidden behind the blurred scene. Unlocking is a
          slide, never a click (SlideToUnlock). */}
      <section className="linkx_confirm_box workspace_lock_box" aria-labelledby="workspace-lock-title" aria-describedby="workspace-lock-body">
        <div className="linkx_confirm_header">
          <ConfirmTitle id="workspace-lock-title" icon="lock">Workspace locked</ConfirmTitle>
          {logoSrc ? <img className="workspace_lock_logo" src={logoSrc} alt="Linkx logo" /> : null}
        </div>
        <div id="workspace-lock-body" className="linkx_confirm_body workspace_lock_body">
          <div className="workspace_lock_who">
            <span className="workspace_lock_avatar" aria-hidden="true">{avatarLetter}</span>
            <span>
              Welcome back, <strong>{displayName}</strong>.
              <small>Your windows and their work are kept as they were.</small>
            </span>
          </div>
          <p className="workspace_lock_hint">
            Locked after {lockMinutes} minute{lockMinutes === 1 ? '' : 's'} without activity. You are signed out after {logoutMinutes} minute{logoutMinutes === 1 ? '' : 's'}.
          </p>
          {lockedBy === 'service' ? (
            <p className="workspace_lock_hint">This session was locked in another tab of this browser, or by the Service.</p>
          ) : null}
          {losses.length ? (
            <div className="workspace_lock_losses">
              <p className="workspace_lock_hint">If you are signed out:</p>
              <ul className="workspace_leave_reasons">{losses.map((reason) => <li key={reason}>{reason}</li>)}</ul>
            </div>
          ) : null}
          {unlockError ? <div className="workspace_lock_error_banner" role="alert">{unlockError}</div> : null}
        </div>
        <div className="linkx_confirm_footer workspace_lock_footer">
          <button type="button" className="linkx_confirm_btn_cancel" disabled={isUnlocking || Boolean(unlockError)} onClick={onLogout}>Sign out</button>
          <SlideToUnlock busy={isUnlocking} disabled={Boolean(unlockError)} onUnlock={() => onUnlock?.()} />
        </div>
      </section>
    </div>
  );
}
