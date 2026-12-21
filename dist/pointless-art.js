// The game's mascot is the hourglass from the desert world.
import {hourglassArt} from './world-art.js';
/** Decorative mascot. Supports happy, thinking, win and oops. */
export function pointlessArt(mood='happy'){return hourglassArt(['happy','thinking','win','oops'].includes(mood)?mood:'happy');}
