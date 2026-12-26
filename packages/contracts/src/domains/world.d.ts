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

export interface WorldDomain {
  snapshot: {
    city: string;
    /** Left out, Clock doesn't show the time of the city. */
    clock?: CityClock;
    /** In order. The first is the weather now, the only one if the rest isn't known. */
    forecast: WeatherStep[];
    /** `other` places are not on the map: mails, sites and events point to them. */
    places: (Place & { kind: 'gas' | 'atm' | 'garage' | 'shop' | 'other' })[];
  };
  actions: Empty;
  events: {
    forecastChanged: { forecast: WeatherStep[] };
    clockChanged: { clock: CityClock };
  };
}
