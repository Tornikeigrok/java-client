import { useLogout, useMe } from '../auth/hooks/use-login';
import { SETTINGS_META, SETTINGS_ROWS } from './constants/settings-constants';
import { enter } from './utils/settings-utils';
import { SettingsHero } from './components/settings-hero';
import { SettingsRow } from './components/settings-row';
import { ProfileDetails } from './components/profile-details';
import { PointsPanel } from './components/points-panel';
import { VerificationPanel } from './components/verification-panel';
import { AddressPanel } from './components/address-panel';
import { FeedbackPanel } from './components/feedback-panel';
import { SessionPanel } from './components/session-panel';
import { StripePortal } from './components/stripe-portal';

export const Settings = () => {
  const { data: user } = useMe();
  const { mutate: logout, isPending: isLoggingOut, isError } = useLogout();
  const feedbackGiven = !!user?.feedbackGiven;

  if (!user) return null;

  return (
    <main aria-labelledby='settings-title' className='min-h-screen bg-[#FBFAF7] px-5 pt-12 pb-24 sm:px-8 lg:pt-16'>
      <title>{SETTINGS_META.title}</title>
      <meta name='description' content={SETTINGS_META.description} />
      <meta name='robots' content='noindex, nofollow' />

      <div className='mx-auto max-w-3xl'>
        <SettingsHero user={user} />

        <span aria-hidden='true' className='mt-12 block h-px origin-left bg-[#1C1A17]/15 motion-safe:animate-rule-x' style={enter(2)} />

        <div className='divide-y divide-[#1C1A17]/10'>
          <SettingsRow id='profile' {...SETTINGS_ROWS.profile} step={3}>
            <ProfileDetails user={user} />
          </SettingsRow>
          <SettingsRow id='points' {...SETTINGS_ROWS.points} step={4}>
            <PointsPanel />
          </SettingsRow>
          <SettingsRow id='verification' {...SETTINGS_ROWS.verification} step={5}>
            <VerificationPanel user={user} />
          </SettingsRow>
          <SettingsRow id='address' {...SETTINGS_ROWS.address} step={6}>
            <AddressPanel user={user} />
          </SettingsRow>
          {/** If feedback is given don't display the row as it is useless */}
          {!feedbackGiven && 
           <SettingsRow id='feedback' {...SETTINGS_ROWS.feedback} step={7}>
             <FeedbackPanel user={user} />
           </SettingsRow>
          }
          <SettingsRow id='stripe-portal' {...SETTINGS_ROWS.stripe_portal} step={8}>
            <StripePortal />
          </SettingsRow>
          <SettingsRow id='session' {...SETTINGS_ROWS.session} step={9}>
            <SessionPanel onLogout={() => logout()} isLoggingOut={isLoggingOut} failed={isError} />
          </SettingsRow>
        </div>
      </div>
    </main>
  );
};
