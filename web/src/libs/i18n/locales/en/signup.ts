import type { Translation } from '../../types';
import type { KO_SIGNUP } from '../ko/signup';

export const EN_SIGNUP: Translation<typeof KO_SIGNUP> = {
  title: 'Sign up',
  description: 'Start your daily newsletters with BomBom.',
  accountInfo: 'Account',
  nickname: 'Nickname',
  email: 'Email',
  emailHelpLabel: 'Why we give you this email address',
  emailInfo: 'Your newsletters will arrive at this address!',
  emailHelp:
    "BomBom receives newsletters at a <b>BomBom-only address</b> (<b>{{domain}}</b>), not your <b>personal email</b>.<br/>- It keeps your newsletters neatly organized.<br/>- This address is used to manage subscriptions, notifications, and blocking.<br/>- It can't send or receive regular email. (Receive only)",
  birthDate: 'Date of birth (optional)',
  gender: 'Gender (optional)',
  male: 'Male',
  female: 'Female',
  terms: 'I agree to the Terms of Service',
  required: 'Required',
  viewTerms: 'View',
  submit: 'Get started',
};
