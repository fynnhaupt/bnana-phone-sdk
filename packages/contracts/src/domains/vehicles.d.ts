import type { Action, Place, Time } from '../basics.js';

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
  kind: 'car' | 'truck' | 'motorbike';
  /** The drawing that comes nearest. */
  drawing: 'coupe' | 'truck' | 'dirt-bike';
  /** The colour of its paint, such as `#c5cbd1`. */
  paint: string;
  state: 'outside' | 'impounded' | 'garage';
  /** Left out if the last spot isn't known. */
  spot?: Omit<Place, 'id'>;
  since: Time;
  /** In percent. */
  fuel: number;
  condition: string;
  impound?: { reason: string; fee: number; readyAt: Time };
}

export interface VehiclesDomain {
  snapshot: {
    /** The one driven last first. */
    vehicles: Vehicle[];
    drivingId?: string;
    /** What `bringHere` costs. Left out, the server doesn't offer it. */
    bringFee?: number;
  };
  actions: {
    /**
     * Takes the fee and brings the vehicle, or does neither. After the fee comes the event `booked`
     * of `bank`, also to the player who asked.
     */
    bringHere: Action<
      { vehicleId: string },
      { vehicle: Vehicle },
      'not-enough-money' | 'not-in-garage' | 'no-room'
    >;
  };
  events: {
    vehicleChanged: { vehicle: Vehicle };
    vehicleGone: { vehicleId: string };
    /** Without an id the player got out. */
    drivingChanged: { vehicleId?: string };
  };
}
