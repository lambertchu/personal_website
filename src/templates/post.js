import React from 'react';
import { graphql, Link } from 'gatsby';
import { GatsbyImage, getImage } from 'gatsby-plugin-image';
import kebabCase from 'lodash/kebabCase';
import PropTypes from 'prop-types';
import { Helmet } from 'react-helmet';
import styled from 'styled-components';
import { Layout } from '@components';
import HydraResults from '@components/hydra-results';

const StyledPostContainer = styled.main`
  max-width: 1000px;
`;
const StyledPostHeader = styled.header`
  margin-bottom: 50px;
  .tag {
    margin-right: 10px;
  }
`;
const StyledCover = styled.figure`
  position: relative;
  max-width: 700px;
  margin: 0 auto;

  > a,
  .gatsby-image-wrapper {
    display: block;
  }

  figcaption {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 10px 14px;
    background: var(--dark-navy);
    color: var(--light-slate);
    font-size: var(--fz-md);
    visibility: hidden;

    a {
      color: var(--green);
      text-decoration: underline;
    }
  }

  &:hover figcaption,
  &:focus-within figcaption {
    visibility: visible;
  }
`;

const StyledPostContent = styled.div`
  margin-bottom: 100px;
  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    margin: 2em 0 1em;
  }

  p {
    margin: 1em 0;
    line-height: 1.5;
    color: var(--light-slate);
  }

  a {
    ${({ theme }) => theme.mixins.inlineLink};
  }

  code {
    background-color: var(--lightest-navy);
    color: var(--lightest-slate);
    border-radius: var(--border-radius);
    font-size: var(--fz-sm);
    padding: 0.2em 0.4em;
  }

  pre code {
    background-color: transparent;
    padding: 0;
  }

  .stats-table {
    overflow-x: auto;
    margin-top: 1.5rem;
    scroll-margin-top: var(--nav-height);
    border: 1px solid var(--lightest-navy);
    border-radius: 8px;
    background: var(--dark-navy);

    &:focus-visible {
      outline: 2px solid var(--green);
      outline-offset: 3px;
    }

    table {
      width: 100%;
      border-spacing: 0;
      color: var(--light-slate);
      font: var(--fz-sm) / 1.4 var(--font-mono);
      font-variant-numeric: tabular-nums;
    }

    th,
    td {
      padding: 11px 10px;
      text-align: right;
      white-space: nowrap;
      background: var(--row-bg, var(--dark-navy));
    }

    th {
      --row-bg: var(--light-navy);
      color: var(--lightest-slate);
      font: 600 var(--fz-xs) / 1.4 var(--font-sans);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    td {
      border-top: 1px solid var(--lightest-navy);
    }

    th:first-child,
    td:first-child {
      position: sticky;
      left: 0;
      padding-left: 16px;
      text-align: left;
    }

    td:first-child {
      color: var(--white);
      font: 500 var(--fz-lg) / 1.2 var(--font-sans);
    }

    th:last-child,
    td:last-child {
      padding-right: 16px;
    }

    strong {
      color: var(--green);
    }

    td:first-child em {
      display: block;
      margin-top: 3px;
      color: var(--slate);
      font-size: var(--fz-sm);
      font-weight: 400;
      font-style: normal;
    }
  }

  .leaderboard {
    tbody tr:first-child,
    tbody tr:last-child {
      --row-bg: var(--light-navy);
    }

    tbody tr:first-child td:first-child {
      box-shadow: inset 3px 0 var(--green);
    }

    th:last-child,
    td:last-child {
      border-left: 1px solid var(--lightest-navy);
    }
  }

  .playing-time {
    td:first-child {
      white-space: normal;
      min-width: 9rem;
    }

    th:nth-child(3),
    td:nth-child(3) {
      --row-bg: var(--light-navy);
      color: var(--green);
    }
  }

  .leaderboard + p {
    margin: 0.55rem 0 1.5rem;
    color: var(--slate);
    font-size: var(--fz-md);
  }
`;

const PostTemplate = ({ data, location }) => {
  const { frontmatter, html } = data.markdownRemark;
  const { title, date, tags, slug, cover, coverAlt, coverCredit } = frontmatter;

  return (
    <Layout location={location}>
      <Helmet title={title} />

      <StyledPostContainer>
        <span className="breadcrumb">
          <span className="arrow">&larr;</span>
          <Link to="/blog">All blog posts</Link>
        </span>

        <StyledPostHeader>
          <h1 className="medium-heading">{title}</h1>
          <p className="subtitle">
            <time>
              {new Date(date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
            <span>&nbsp;&mdash;&nbsp;</span>
            {tags &&
              tags.length > 0 &&
              tags.map((tag, i) => (
                <Link key={i} to={`/blog/tags/${kebabCase(tag)}/`} className="tag">
                  #{tag}
                </Link>
              ))}
          </p>
        </StyledPostHeader>

        {coverCredit && (
          <StyledCover>
            <a href={cover.publicURL} aria-describedby="cover-credit">
              <GatsbyImage image={getImage(cover)} alt={coverAlt} />
            </a>
            <figcaption id="cover-credit">
              {coverCredit.caption} Photo by{' '}
              <a href={coverCredit.source}>{coverCredit.photographer}</a>, {coverCredit.changes}{' '}
              under <a href={coverCredit.licenseUrl}>{coverCredit.license}</a>.
            </figcaption>
          </StyledCover>
        )}

        <StyledPostContent dangerouslySetInnerHTML={{ __html: html }} />
        {slug === '/blog/vibe-coding-baseball-part-2' && <HydraResults />}
      </StyledPostContainer>
    </Layout>
  );
};

export default PostTemplate;

PostTemplate.propTypes = {
  data: PropTypes.object,
  location: PropTypes.object,
};

export const pageQuery = graphql`
  query ($path: String!) {
    markdownRemark(frontmatter: { slug: { eq: $path } }) {
      html
      frontmatter {
        title
        description
        date
        slug
        tags
        cover {
          publicURL
          childImageSharp {
            gatsbyImageData(width: 700, formats: [AUTO, WEBP, AVIF])
          }
        }
        coverAlt
        coverCredit {
          caption
          photographer
          source
          changes
          license
          licenseUrl
        }
      }
    }
  }
`;
