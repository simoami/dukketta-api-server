module.exports = (Project) => {

  // Project.observe('before save', (ctx, next) => {
  //
  //   // Assign current user as userId if new instance
  //   if (ctx.instance) {
  //     const { accessToken } = ctx.options;
  //     if (accessToken && accessToken.userId) {
  //       ctx.instance.userId = accessToken.userId;
  //     }
  //   }
  //   next();
  // });

  Project.observe('after save', (ctx, next) => {

    // force include related entities when not fetched. By default included entities do not work with create() and update.
    // So we polyfill with an empty array.
    if (ctx.instance) {
      Object.keys(Project.relations).forEach((related) => {
        ctx.instance.__data[related] = ctx.instance.__data[related] || [];
      });
    }
    next();
  });

  Project.observe('access', /* limitToTenant */(ctx, next) => {
    ctx.query.where = ctx.query.where || {};
    const { accessToken } = ctx.options;
    if (accessToken && accessToken.userId) {
      // TODO restore to limit access to owner or authorized
      // ctx.query.where.userId = accessToken.userId;
      next();
      return;
    }
    next();
    // next(new Error('Operation not allowed. No user found in context'));
  });

};
