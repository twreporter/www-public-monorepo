import { Head, Html, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html data-scroll-behavior="smooth">
      <Head>
        <link rel="stylesheet" href="/lexical-editor/style.css" />
        {/* Same Adobe Fonts kit as the published article, including dynamic CJK subsets. */}
        <script
          id="adobe-fonts"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: load the article's Adobe Fonts kit
          dangerouslySetInnerHTML={{
            __html: `(function(d) {
              var config = { kitId: 'vlk1qbe', scriptTimeout: 3000, async: true };
              var script = d.createElement('script');
              script.src = 'https://use.typekit.net/' + config.kitId + '.js';
              script.async = true;
              script.onload = function() { window.Typekit.load(config); };
              d.head.appendChild(script);
            })(document);`,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
