import type { HomeServiceSlug } from '@/constants/services';
import { HOME_SERVICES } from './constants/home-services-constants';
import { ServicePage } from './service-page';

export const HomeServicePage = ({ slug }: { slug: HomeServiceSlug }) => <ServicePage key={slug} content={HOME_SERVICES[slug]} />;
