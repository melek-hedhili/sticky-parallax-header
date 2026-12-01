const { themes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
module.exports = {
  title: 'React Native Sticky Parallax Header',
  tagline:
    'A simple React Native library, enabling to create a fully custom header for your iOS and Android apps.',
  url: 'https://melek-hedhili.github.io',
  baseUrl: '/sticky-parallax-header/',
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  favicon: 'img/netguru_logo.png',
  organizationName: 'melek-hedhili', // Usually your GitHub org/user name.
  projectName: 'sticky-parallax-header', // Usually your repo name.
  themeConfig: {
    navbar: {
      title: 'React Native Sticky Parallax Header',
      logo: {
        alt: 'React Native Sticky Parallax Header Logo',
        src: 'img/netguru_logo.png',
      },
      items: [
        {
          type: 'docsVersionDropdown',
          position: 'left',
        },
        {
          to: 'docs/introduction/getting-started',
          activeBasePath: 'docs',
          label: 'Docs',
          position: 'right',
        },
        {
          href: 'https://github.com/melek-hedhili/sticky-parallax-header',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Docs',
              to: 'docs/introduction/getting-started',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Stack Overflow',
              href: 'https://stackoverflow.com/questions/tagged/sticky-parallax-header',
            },
            {
              label: 'Twitter',
              href: 'https://twitter.com/netguru',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/melek-hedhili/sticky-parallax-header',
            },
          ],
        },
      ],
      logo: {
        src: 'img/netguru-footer-logo.png',
      },
      copyright: `Copyright © ${new Date().getFullYear()} Netguru, Inc. Built with Docusaurus.`,
    },
    prism: {
      theme: themes.github,
      darkTheme: themes.dracula,
      additionalLanguages: ['bash', 'diff', 'json'],
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/melek-hedhili/sticky-parallax-header/tree/master/docs/',
          lastVersion: 'current',
          versions: {
            current: {
              label: '2.0.0',
            },
          },
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      },
    ],
  ],
};
