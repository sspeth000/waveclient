# Modifications

In-game modification panel for Waveclient.

## Controls
- Jump Height: numeric text field, applied to the local movement physics.
- Walk Speed: numeric text field, overrides the normal movement speed.
- Flight: toggle on/off.
- Flight Speed: numeric text field, controls horizontal and vertical flight speed.
- Ascend / Descend: press-and-hold controls for touch devices and desktop.

The panel is loaded by `index.html`. The small hooks in the generated game bundle expose the movement constants and apply the values entered here.

## Notes
These are client-side changes. The game server may correct or reject movement that it does not accept, depending on its authority settings.
