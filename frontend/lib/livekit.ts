import {
  isTrackReference,
  TrackReferenceOrPlaceholder,
} from '@livekit/components-react';

export async function fetchToken(roomName: string, participantName: string) {
  const response = await fetch(
    process.env.NEXT_PUBLIC_SERVER_URL + '/rooms/generate-token',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName,
        participantName,
      }),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to get token ${error.message}`);
  }

  const data = await response.json();
  return data.token;
}

export function isTrackReferencePlaceholder(
  trackReference?: TrackReferenceOrPlaceholder,
): trackReference is TrackReferenceOrPlaceholder {
  if (!trackReference) {
    return false;
  }
  return (
    trackReference.hasOwnProperty('participant') &&
    trackReference.hasOwnProperty('source') &&
    typeof trackReference.publication === 'undefined'
  );
}

export function getTrackReferenceId(
  trackReference: TrackReferenceOrPlaceholder | number,
) {
  if (
    typeof trackReference === 'string' ||
    typeof trackReference === 'number'
  ) {
    return `${trackReference}`;
  } else if (isTrackReferencePlaceholder(trackReference)) {
    return `${trackReference.participant.identity}_${trackReference.source}_placeholder`;
  } else if (isTrackReference(trackReference)) {
    return `${trackReference.participant.identity}_${trackReference.publication.source}_${trackReference.publication.trackSid}`;
  } else {
    throw new Error(
      `Can't generate a id for the given track reference: ${trackReference}`,
    );
  }
}

export function isEqualTrackRef(
  a?: TrackReferenceOrPlaceholder,
  b?: TrackReferenceOrPlaceholder,
): boolean {
  if (a === undefined || b === undefined) {
    return false;
  }
  if (isTrackReference(a) && isTrackReference(b)) {
    return a.publication.trackSid === b.publication.trackSid;
  } else {
    return getTrackReferenceId(a) === getTrackReferenceId(b);
  }
}
