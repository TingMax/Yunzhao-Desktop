// The strip at the screen's own edge that summons a hidden bar.
#pragma once

#include <windows.h>

#include <algorithm>
#include <cmath>

namespace yunzhao {

// In DIP and in screen px. The pointer has to be inside it: resting near the bottom of the screen
// is not a summon, or the bar jumps out whenever the pointer crosses the bottom of a window in use.
constexpr float kRevealEdgeDip = 3.f;
// When Explorer's taskbar is gone, this strip is the only way back to a bar. A 3 DIP edge is easy
// to miss (the "taskbar is gone" report); match a normal auto-hide tray so the bottom of a
// maximized window still counts.
constexpr float kRevealEdgeWhenSystemHiddenDip = 24.f;
inline int RevealEdgePx(float scale, bool systemTaskbarHidden = false)
{
    const float sc = scale > 0.25f && scale < 8.f ? scale : 1.f;
    if (systemTaskbarHidden)
        return std::clamp(int(std::lround(kRevealEdgeWhenSystemHiddenDip * sc)), 16, 72);
    return std::clamp(int(std::lround(kRevealEdgeDip * sc)), 2, 8);
}

// A pointer on `monitor`'s own bottom edge, strictly inside its width. Only the last few pixels
// count: the work area's edge, a window's bottom border and a hover near the bottom all sit above
// it, and treating those as "the edge" made the bar jump out over a window in use.
// `systemTaskbarHidden`: Yunzhao replaced Explorer's tray — use the wider strip (see above).
inline bool TouchingBottomEdge(POINT pointer, const RECT& monitor, float scale, bool systemTaskbarHidden = false)
{
    return pointer.x >= monitor.left && pointer.x < monitor.right &&
           pointer.y >= monitor.bottom - RevealEdgePx(scale, systemTaskbarHidden) && pointer.y >= monitor.top;
}

// The same test for a monitor handle, which is what the bar's reveal loop has at hand.
inline bool TouchingBottomEdge(POINT pointer, HMONITOR monitor, float scale, bool systemTaskbarHidden = false)
{
    MONITORINFO mi{sizeof(mi)};
    if (!monitor || !GetMonitorInfoW(monitor, &mi))
        return false;
    return TouchingBottomEdge(pointer, mi.rcMonitor, scale, systemTaskbarHidden);
}

} // namespace yunzhao
