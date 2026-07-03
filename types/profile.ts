export interface ProfileData {
  name: string;
  university: string;
  college: string;
  department: string;
  studyStage: string;
}

export const EMPTY_PROFILE: ProfileData = {
  name: '',
  university: '',
  college: '',
  department: '',
  studyStage: '',
};
