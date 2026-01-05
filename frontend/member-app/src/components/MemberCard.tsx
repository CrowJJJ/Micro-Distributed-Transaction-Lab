import type { Member } from '../types';

interface Props {
  member: Member;
}

export const MemberCard = ({ member }: Props) => (
  <article className="member-card">
    <header>
      <h3>{member.name}</h3>
      <span>{member.status}</span>
    </header>
    <p>{member.email}</p>
  </article>
);
