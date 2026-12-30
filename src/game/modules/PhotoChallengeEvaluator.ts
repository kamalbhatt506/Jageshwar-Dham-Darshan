import * as THREE from 'three';
import { PHOTO_CHALLENGES } from '../../data/photoChallenges';
import { TimeOfDay } from '../../data/types';
import { PhotoChallenge, PhotoChallengeResult } from '../../data/upgradeTypes';

const _camForward = new THREE.Vector3();
const _toTarget = new THREE.Vector3();

export interface PhotoEvaluationMatch {
  challenge: PhotoChallenge;
  result: PhotoChallengeResult;
}

/**
 * Evaluates real 3D camera position & framing alignment against all Photography Challenges
 * whenever the pilgrim captures a snapshot or drone photograph.
 */
export function evaluatePhotoChallenges(
  camera: THREE.PerspectiveCamera,
  timeOfDay: TimeOfDay,
  droneActive: boolean
): PhotoEvaluationMatch[] {
  const matches: PhotoEvaluationMatch[] = [];
  camera.getWorldDirection(_camForward).normalize();

  for (const ch of PHOTO_CHALLENGES) {
    if (ch.requiresDrone && !droneActive) continue;

    _toTarget.set(
      ch.targetPos.x - camera.position.x,
      ch.targetPos.y - camera.position.y,
      ch.targetPos.z - camera.position.z
    );
    const dist = _toTarget.length();
    if (dist > ch.maxDistance || dist < 1.2) continue;

    _toTarget.multiplyScalar(1 / dist);
    const alignment = _camForward.dot(_toTarget);
    if (alignment < ch.minAlignmentDot) continue;

    // Award 1-3 stars based on composition centering & atmospheric golden-hour bonus
    let stars: 1 | 2 | 3 = 1;
    if (alignment >= ch.minAlignmentDot + 0.1) stars = 2;
    if (
      alignment >= ch.minAlignmentDot + 0.16 ||
      (stars === 2 && (timeOfDay === 'morning' || timeOfDay === 'evening'))
    ) {
      stars = 3;
    }

    matches.push({
      challenge: ch,
      result: {
        challengeId: ch.id,
        stars,
        completedAt: Date.now(),
      },
    });
  }

  return matches;
}
