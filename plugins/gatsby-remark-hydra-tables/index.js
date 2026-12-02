const tables = {
  System: {
    id: 'projection-results',
    className: ['stats-table', 'leaderboard'],
    ariaLabel: '2026 projection accuracy by system',
  },
  'Hitters scored': {
    id: 'playing-time-results',
    className: ['stats-table', 'playing-time'],
    ariaLabel: 'Playing time model comparison',
  },
};

module.exports = ({ markdownNode, markdownAST }) => {
  if (markdownNode.frontmatter.slug !== '/blog/vibe-coding-baseball-part-2') {
    return;
  }

  markdownAST.children = markdownAST.children.map(node => {
    if (node.type !== 'table') {
      return node;
    }

    const header = node.children[0].children[0].children[0]?.value;
    if (!Object.prototype.hasOwnProperty.call(tables, header)) {
      return node;
    }

    return {
      type: 'tableRegion',
      data: {
        hName: 'div',
        hProperties: { ...tables[header], role: 'region', tabIndex: 0 },
      },
      children: [node],
    };
  });
};
