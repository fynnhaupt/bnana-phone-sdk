import type { Empty, Place, Time } from '../basics.js';

export interface WeatherStep {
  startsAt: Time;
  condition: 'sunny' | 'partly-cloudy' | 'cloudy' | 'rain' | 'storm' | 'fog';
  /** In degrees Celsius. */
  temperature?: number;
  road?: string;
  air?: string;
  sea?: string;
}

/** `minuteOfDay` was the time of the city at `at`, and it goes `speed` times as fast as ours. */
export interface CityClock {
  at: Time;
  minuteOfDay: number;
  speed: number;
}

/** What the status bar shows. It is only shown: nothing on the device stops working. */
export interface DeviceState {
  /** In percent, 0 to 100. Left out, core shows its own. */
  battery?: number;
  isCharging?: boolean;
  /** Left out, core shows a full signal. */
  signal?: 0 | 1 | 2 | 3 | 4;
  /** Such as `5G`, at most 4 characters. */
  network?: string;
}

export interface WorldDomain {
  snapshot: {
    city: string;
    /** Left out, Clock doesn't show the time of the city. */
    clock?: CityClock;
    /** In order. The first is the weather now, the only one if the rest isn't known. */
    forecast: WeatherStep[];
    /** `other` places are not on the map: mails, sites and events point to them. */
    places: (Place & { kind: 'gas' | 'atm' | 'garage' | 'shop' | 'other' })[];
    /** When the city restarts next. Left out if it isn't known. */
    restartsAt?: Time;
    /** Of the player who asks. Left out, core shows a full signal and its own battery. */
    device?: DeviceState;
  };
  actions: Empty;
  events: {
    forecastChanged: { forecast: WeatherStep[] };
    clockChanged: { clock: CityClock };
    /** Without a time it isn't known any more, or there is no restart. */
    restartChanged: { restartsAt?: Time };
    /** For one player, never for `all`. All of it, as what is left out counts as left out. */
    deviceChanged: { device: DeviceState };
  };
}
