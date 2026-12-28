export interface GitHubUserDto {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  type: string;
  name?: string | null;
  bio?: string | null;
  location?: string | null;
  company?: string | null;
  public_repos?: number;
  followers?: number;
  following?: number;
}

/** Неизменяемая доменная модель. DTO внешнего API не попадает в представление. */
export class GitHubUser {
  readonly id: number;
  readonly login: string;
  readonly avatarUrl: string;
  readonly profileUrl: string;
  readonly type: string;
  readonly name: string | null;
  readonly bio: string | null;
  readonly location: string | null;
  readonly company: string | null;
  readonly publicRepos: number;
  readonly followers: number;
  readonly following: number;

  constructor(dto: GitHubUserDto) {
    this.id = dto.id;
    this.login = dto.login;
    this.avatarUrl = dto.avatar_url;
    this.profileUrl = `https://github.com/${encodeURIComponent(dto.login)}`;
    this.type = dto.type;
    this.name = dto.name ?? null;
    this.bio = dto.bio ?? null;
    this.location = dto.location ?? null;
    this.company = dto.company ?? null;
    this.publicRepos = dto.public_repos ?? 0;
    this.followers = dto.followers ?? 0;
    this.following = dto.following ?? 0;
    Object.freeze(this);
  }

  get displayName(): string {
    return this.name || this.login;
  }
  get typeLabel(): string {
    return this.type === 'Organization'
      ? 'Организация'
      : this.type === 'Bot'
        ? 'Бот'
        : 'Пользователь';
  }
}
