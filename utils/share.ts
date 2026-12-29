// Shared lists and votes live entirely in the link, so they need no account or database.
export interface Vote {
    name: string;
    ids: number[];
}

const MAX_VOTES = 12;
const MAX_NAME_LENGTH = 20;

const first = (value: unknown) => String((Array.isArray(value) ? value[0] : value) ?? '');

export const parseIds = (value: unknown, max = 60) => {
    const ids = first(value).split(',').filter(id => /^\d{1,9}$/.test(id)).map(Number).filter(Boolean);
    return [...new Set(ids)].slice(0, max);
};

export const cleanName = (name: string) => name.replace(/[~\s]+/g, ' ').trim().slice(0, MAX_NAME_LENGTH).trim();

// Each vote is written as "name~id.id"
export const parseVotes = (value: unknown, movieIds: number[]) => {
    const votes = new Map<string, Vote>();
    for (const entry of [value].flat()) {
        const [rawName = '', rawIds] = String(entry ?? '').split('~');
        const name = cleanName(rawName);
        if (!name || rawIds === undefined) continue;
        const ids = [...new Set(rawIds.split('.').map(Number))].filter(id => movieIds.includes(id));
        votes.set(name.toLowerCase(), { name, ids });
    }
    return [...votes.values()].slice(0, MAX_VOTES);
};

// Voting again under the same name replaces the earlier vote
export const addVote = (votes: Vote[], vote: Vote) => {
    const name = cleanName(vote.name);
    return [...votes.filter(existing => existing.name.toLowerCase() !== name.toLowerCase()), { name, ids: vote.ids }];
};

export const voteQuery = (movieIds: number[], votes: Vote[]) => ({
    ids: movieIds.join(','),
    ...(votes.length && { v: votes.map(({ name, ids }) => `${name}~${ids.join('.')}`) }),
});

export const leaders = (movieIds: number[], votes: Vote[]) => {
    const counts = movieIds.map(id => ({ id, count: votes.filter(({ ids }) => ids.includes(id)).length }));
    const most = Math.max(0, ...counts.map(({ count }) => count));
    return most ? counts.filter(({ count }) => count === most).map(({ id }) => id) : [];
};
