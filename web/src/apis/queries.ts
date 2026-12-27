import { articlesQueries } from './articles/articles.query';
import { authQueries } from './auth/auth.query';
import { blogQueries } from './blog/blog.query';
import { bomiQueries } from './bomi/bomi.query';
import { bookmarkQueries } from './bookmark/bookmark.query';
import { challengeQueries } from './challenge/challenge.query';
import { eventQueries } from './event/event.query';
import { faqQueries } from './faq/faq.query';
import { highlightQueries } from './highlight/highlight.query';
import { inquiryQueries } from './inquiry/inquiry.query';
import { leagueQueries } from './league/league.query';
import { literacyQuizQueries } from './literacyQuiz/literacyQuiz.query';
import { maeilMailQueries } from './maeilMail/maeilMail.query';
import { membersQueries } from './members/members.query';
import { newsletterRequestsQueries } from './newsletterRequests/newsletterRequests.query';
import { newslettersQueries } from './newsletters/newsletters.query';
import { noticeQueries } from './notice/notice.query';
import { notificationQueries } from './notification/notification.query';
import { previousArticlesQueries } from './previousArticles/previousArticles.query';
import { recapQueries } from './recap/recap.query';
import { signupSourceQueries } from './signupSource/signupSource.query';
import { subscriptionsQueries } from './subscriptions/subscriptions.query';

export const queries = {
  ...recapQueries,
  // articles
  ...articlesQueries,

  // auth
  ...authQueries,

  // bomi
  ...bomiQueries,

  // challenge
  ...challengeQueries,

  // bookmarks
  ...bookmarkQueries,

  // highlights
  ...highlightQueries,

  // inquiry
  ...inquiryQueries,

  // league
  ...leagueQueries,

  // literacy quiz
  ...literacyQuizQueries,

  // maeil-mail
  ...maeilMailQueries,

  // members
  ...membersQueries,

  // newsletters
  ...newslettersQueries,

  // newsletter requests
  ...newsletterRequestsQueries,

  // notices
  ...noticeQueries,

  // notification
  ...notificationQueries,

  // previous articles
  ...previousArticlesQueries,

  // blog
  ...blogQueries,

  // event
  ...eventQueries,

  // faq
  ...faqQueries,

  // subscriptions
  ...subscriptionsQueries,

  // signup source
  ...signupSourceQueries,
};
