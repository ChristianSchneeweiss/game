export type PartyMember = { id: string; team: string };

export function partyColor(id: string, participants?: PartyMember[]) {
  const party = participants
    ?.filter((member) => member.team === "TEAM_A")
    .map((member) => member.id)
    .sort();
  const index =
    party && party.length > 1
      ? party.indexOf(id)
      : id.charCodeAt(id.length - 1) + 1;
  return index % 2 === 0 ? "amber" : "teal";
}
