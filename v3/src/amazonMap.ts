// Amazon Day 1, 2121 7th Ave, Seattle. Google's saved camera is south of
// the tower. Apple frames the destination itself instead of the camera.
const googleMaps = "https://www.google.com/maps/place/Amazon+-+Day+1/@47.6132154,-122.339846,436a,35y,39.31t/data=!3m2!1e3!5s0x5490154bc54efa4f:0xe4e5e3a28fcf654c!4m6!3m5!1s0x549015370266a9e3:0x1fbf55cdae68a4a1!8m2!3d47.6161585!4d-122.33991!16s%2Fg%2F11gfgwtcld";
const appleMaps = "https://maps.apple.com/frame?map=hybrid&center=47.6161585,-122.33991&heading=0&pitch=39.31&distance=560";

export function amazonMapUrl(userAgent: string, touchPoints = 0) {
  // iPadOS can request desktop pages with a Mac user agent.
  const isIPad = /Macintosh/.test(userAgent) && touchPoints > 1;
  return isIPad || /iPhone|iPad|iPod/.test(userAgent) ? appleMaps : googleMaps;
}
