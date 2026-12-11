export type SignupInput = {
  name: string;
  email: string;
  password: string;
  confirm: string;
  acceptedTerms: boolean;
};

export type SignupErrors = Partial<
  Record<'name' | 'email' | 'password' | 'confirm' | 'terms', string>
>;

export const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const passwordRequirements = (value: string) => ({
  length: value.length >= 6,
  number: /\d/.test(value),
});

export const passwordIssues = (value: string) => {
  const {length, number} = passwordRequirements(value);
  const issues: string[] = [];
  if (!length) issues.push('at least 6 characters');
  if (!number) issues.push('one number');
  return issues;
};

export const signupErrors = (input: SignupInput): SignupErrors => {
  const errors: SignupErrors = {};
  if (input.name.trim().length < 2) errors.name = 'Enter your full name.';
  if (!isValidEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (passwordIssues(input.password).length) {
    errors.password = 'Use 6+ characters and one number.';
  }
  if (!input.confirm || input.confirm !== input.password) {
    errors.confirm = 'Passwords do not match.';
  }
  if (!input.acceptedTerms) errors.terms = 'Please accept the terms.';
  return errors;
};
