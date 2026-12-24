const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };

/** Constraints for a camera, or for the rear camera if there is no id. */
export const constraintsFor = (id) => ({ ...VIDEO, ...(id ? { deviceId: { exact: id } } : { facingMode: 'environment' }) });

export async function openCamera(id, tries = 4) {
  if (!navigator.mediaDevices) throw new Error('needs HTTPS or localhost');
  try {
    return await navigator.mediaDevices.getUserMedia({ video: constraintsFor(id) });
  } catch (error) {
    // Another page or app may just be about to release the camera
    if (error.name === 'NotReadableError' && tries > 1) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return openCamera(id, tries - 1);
    }
    // The chosen camera may be gone
    if (!id || !['OverconstrainedError', 'NotFoundError'].includes(error.name)) throw error;
    return navigator.mediaDevices.getUserMedia({ video: constraintsFor() });
  }
}

/** Index of the best camera for LEDs: the normal rear one; wide lenses show LEDs too small, infrared shows no colors. */
export function recommendCamera(labels) {
  const points = labels.map((label, i) => (/back|rear|rück/i.test(label) ? 10 : 0)
    - (/wide|weit|tele|macro|makro|depth/i.test(label) ? 5 : 0) - (/infrared|\bIR\b/i.test(label) ? 20 : 0)
    // Android numbers its cameras, the main one comes first
    - Math.min(4, Number(label.match(/camera2? (\d+)/)?.[1] ?? 0)) * 0.1 - i * 0.01);
  return points.indexOf(Math.max(...points));
}
