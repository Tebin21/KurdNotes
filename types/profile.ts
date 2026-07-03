export const EDUCATION_TYPES = ['highSchool', 'institute', 'university', 'teacher', 'other'] as const;
export type EducationType = (typeof EDUCATION_TYPES)[number];

export interface ProfileData {
  name: string;
  educationType: EducationType | null;
}

export const EMPTY_PROFILE: ProfileData = {
  name: '',
  educationType: null,
};
