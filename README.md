# Object Contact Highlight

PolyTrack 0.6.3 / PolyModLoader 0.6.3.

## Install

Add this URL in PML:

`https://cdn.polymodloader.com/gh/rtdekid-source/object-contact-highlight/main/`

## Controls

- Contact preview is enabled by default in the editor.
- Press **F9** to toggle it. The key can be changed in PML Keybinds.
- Cyan face markers show where the currently selected block will touch existing placed objects.
- Red markers show tiles where the selected block would overlap existing objects.
- Markers move with the prospective placement position and update before the block is placed.

## Detection scope

The preview uses PolyTrack's rotated editor tile footprints and the editor's current prospective placement cell. It highlights shared tile faces and occupied-tile overlaps. It does not calculate triangle-level mesh intersections or edge-only/corner-only contact. The overlay does not modify track data.

## Compatibility

- PolyTrack: `0.6.3`
- PolyModLoader: `0.6.3`
- Editor preview hook: `112.bundle.js` from the PolyTrack 0.6.3 source.
