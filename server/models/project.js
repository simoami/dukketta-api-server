module.exports = (Project) => {

  Project.observe('after save', (ctx, next) => {

    // force include related entities when not fetched. By default included entities do not work with create().
    // So we polyfill with an empty array.
    if (ctx.instance) {
      Object.keys(Project.relations).forEach((related) => {
        ctx.instance.__data[related] = ctx.instance.__data[related] || [];
      });
    }
    next();
  });
};
