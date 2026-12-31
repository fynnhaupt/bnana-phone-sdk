import type { Position } from './basics.js';

/** What a character can hold in the hand. `tablet` is only a name so far. */
export type DeviceId = 'phone' | 'tablet';

/** The colours of the body. */
export type DeviceColor = 'black' | 'white' | 'yellow';

/**
 * The corners of a flat surface of the model, in metres in the space of the model, as one reads it:
 * top left, top right, bottom right and bottom left.
 */
export type DeviceCorners = [Position, Position, Position, Position];

/**
 * What the resource of a device tells core, which does the rest. Only plain data. The resource
 * streams the models and textures named here itself.
 */
export interface DeviceDefinition {
  contract: 1;
  id: DeviceId;
  /** Names of streamed models. Each needs a `.ztyp`, which makes the name known to the game. */
  models: {
    /** The one in the player's own hand, the only one with the page on it. */
    own: string;
    /**
     * What the other players see. They look the same, but none of their textures is one that core
     * replaces on `own`, or they would show the page of whoever looks at them.
     */
    others: Record<DeviceColor, string>;
  };
  /** Names in the streamed texture pack `pack`, without the pack. */
  textures: {
    pack: string;
    /** The body of `own`. The model itself uses the one of `black`, which core replaces. */
    body: Record<DeviceColor, string>;
    /** The home screen on the models in `others`. Core replaces it with a picture for the light. */
    home: string;
    /** The surface beside the body of `own`, where core puts the key hints. Clear without them. */
    keyHints: string;
  };
  /** Where core puts the page on `own`. */
  screen: {
    /**
     * The hash of the texture as text, such as `0x76bb9bc0e95902f1`: the one for the light of the
     * screen, as the page shines and isn't lit by the game.
     */
    texture: string;
    /** Which material of the model has that texture, and in which of its slots. */
    material: number;
    slot: number;
    corners: DeviceCorners;
  };
  /** The surface that `textures.keyHints` is on. */
  keyHints: {
    corners: DeviceCorners;
  };
}
