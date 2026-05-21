// ─── SoundService — Singleton ──────────────────────────────────────────────────
// Manages all audio playback: order alerts, success chimes, etc.
// Uses expo-av for cross-platform audio support.
//
// Swap guide: This service is self-contained. No component knows about
// expo-av — they only call SoundService.playOrderAlert() etc.
// ────────────────────────────────────────────────────────────────────────────────

import { Audio, AVPlaybackStatus } from 'expo-av';
import { Platform } from 'react-native';

class SoundService {
  private static instance: SoundService;

  private orderAlertSound: Audio.Sound | null = null;
  private successSound: Audio.Sound | null = null;
  private isOrderAlertPlaying = false;
  private isInitialized = false;

  private constructor() {}

  // ── Singleton accessor ─────────────────────────────────────────────────────

  static getInstance(): SoundService {
    if (!SoundService.instance) {
      SoundService.instance = new SoundService();
    }
    return SoundService.instance;
  }

  // ── Audio mode configuration ───────────────────────────────────────────────
  // iOS: plays in silent mode. Android: ducks other audio.

  private async configureAudioMode(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,       // Critical: play even if iPhone is on silent
        staysActiveInBackground: true,     // Keep playing when app is backgrounded
        shouldDuckAndroid: true,            // Lower other app audio instead of pausing
        playThroughEarpieceAndroid: false,  // Use speaker, not earpiece
      });
      this.isInitialized = true;
    } catch (error) {
      console.warn('[SoundService] Failed to configure audio mode:', error);
    }
  }

  // ── Order Alert Sound ──────────────────────────────────────────────────────

  /**
   * Pre-loads the order alert sound from assets.
   * Call this early (e.g. when going online) so playback is instant.
   */
  async loadOrderAlertSound(): Promise<void> {
    try {
      await this.configureAudioMode();

      // Unload any existing instance first
      if (this.orderAlertSound) {
        await this.orderAlertSound.unloadAsync();
        this.orderAlertSound = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/new_order.wav'),
        {
          shouldPlay: false,
          isLooping: true,
          volume: 1.0,
        }
      );

      this.orderAlertSound = sound;

      // Listen for playback status to handle unexpected stops
      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (status.isLoaded && !status.isPlaying && this.isOrderAlertPlaying) {
          // Sound stopped unexpectedly — could be an OS interruption
          console.warn('[SoundService] Order alert stopped unexpectedly');
        }
      });
    } catch (error) {
      // Graceful failure — app works fine without sound
      console.warn('[SoundService] Could not load order alert sound:', error);
      this.orderAlertSound = null;
    }
  }

  /**
   * Plays the order alert sound in a loop at full volume.
   * Safe to call even if the sound failed to load.
   */
  async playOrderAlert(): Promise<void> {
    if (this.isOrderAlertPlaying) return;

    try {
      await this.configureAudioMode();

      if (!this.orderAlertSound) {
        await this.loadOrderAlertSound();
      }

      if (this.orderAlertSound) {
        await this.orderAlertSound.setPositionAsync(0);
        await this.orderAlertSound.setIsLoopingAsync(true);
        await this.orderAlertSound.setVolumeAsync(1.0);
        await this.orderAlertSound.playAsync();
        this.isOrderAlertPlaying = true;
      }
    } catch (error) {
      console.warn('[SoundService] Failed to play order alert:', error);
      this.isOrderAlertPlaying = false;
    }
  }

  /**
   * Stops the order alert sound and resets position.
   */
  async stopOrderAlert(): Promise<void> {
    this.isOrderAlertPlaying = false;

    try {
      if (this.orderAlertSound) {
        await this.orderAlertSound.stopAsync();
        await this.orderAlertSound.setPositionAsync(0);
      }
    } catch (error) {
      console.warn('[SoundService] Failed to stop order alert:', error);
    }
  }

  // ── Success Sound ──────────────────────────────────────────────────────────

  /**
   * Plays a short success chime (order completed, delivery confirmed, etc).
   * Creates a one-shot sound instance that auto-unloads after playback.
   */
  async playSuccessSound(): Promise<void> {
    try {
      await this.configureAudioMode();

      // Unload previous success sound if it exists
      if (this.successSound) {
        await this.successSound.unloadAsync();
        this.successSound = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/success.mp3'),
        {
          shouldPlay: true,
          isLooping: false,
          volume: 0.8,
        }
      );

      this.successSound = sound;

      // Auto-unload after playback finishes
      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync().catch(() => {});
          this.successSound = null;
        }
      });
    } catch (error) {
      console.warn('[SoundService] Failed to play success sound:', error);
    }
  }

  // ── Cleanup ────────────────────────────────────────────────────────────────

  /**
   * Unloads all sounds and resets state. Call on logout or app teardown.
   */
  async cleanup(): Promise<void> {
    this.isOrderAlertPlaying = false;

    try {
      if (this.orderAlertSound) {
        await this.orderAlertSound.unloadAsync();
        this.orderAlertSound = null;
      }
      if (this.successSound) {
        await this.successSound.unloadAsync();
        this.successSound = null;
      }
    } catch (error) {
      console.warn('[SoundService] Cleanup error:', error);
    }

    this.isInitialized = false;
  }

  // ── Getters ────────────────────────────────────────────────────────────────

  get isPlaying(): boolean {
    return this.isOrderAlertPlaying;
  }
}

export default SoundService;
