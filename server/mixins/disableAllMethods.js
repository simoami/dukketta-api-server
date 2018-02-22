// based on https://github.com/strongloop/loopback/issues/651#issuecomment-259540469
const debug = require('debug')('app:mixins:disableAllMethods');

const
  relationMethodPrefixes = [
    'prototype.__findById__',
    'prototype.__destroyById__',
    'prototype.__updateById__',
    'prototype.__exists__',
    'prototype.__link__',
    'prototype.__get__',
    'prototype.__create__',
    'prototype.__update__',
    'prototype.__destroy__',
    'prototype.__unlink__',
    'prototype.__count__',
    'prototype.__delete__'
  ];

function reportDisabledMethod(model, methods) {
  const joinedMethods = methods.join(', ');

  if (methods.length) {
    debug(`HIDE remote methods for Model '${model.sharedClass.name}': ${joinedMethods}`);
  }
}

function getAclMethods(model) {
  const acls = model.definition.settings.acls || [];
  let authorizedMethods = [];

  acls.forEach((acl) => {
    if (acl.permission === 'ALLOW' && acl.property) {
      if (Array.isArray(acl.property)) {
        authorizedMethods = authorizedMethods.concat(acl.property);
      } else if (acl.property !== '*') {
        authorizedMethods.push(acl.property);
      }
    }
  });
  if (authorizedMethods.length) {
    debug(`EXPOSE methods for Model '${model.sharedClass.name}': ${authorizedMethods.join(',')}`);
  }
  return authorizedMethods;
}

/**
 * Options for disableAllExcept
 * @param model -- The model to operate on
 * @param methodsToExpose -- An array of method names
 */

function disableAllExcept(model, methodsToExpose) {
  const
    explicitMethods = getAclMethods(model);
  const
    excludedMethods = methodsToExpose ? methodsToExpose.concat(explicitMethods) :
    explicitMethods;
  const hiddenMethods = [];

  if (model && model.sharedClass) {
    model.sharedClass.methods().forEach(disableMethod);
    Object.keys(model.definition.settings.relations)
      .forEach(disableRelatedMethods);
    reportDisabledMethod(model, hiddenMethods);
  }

  function disableRelatedMethods(relation) {
    relationMethodPrefixes.forEach((prefix) => {
      const methodName = prefix + relation;
      disableMethod({
        name: methodName
      });
    });
  }

  function disableMethod(method) {
    const methodName = method.name;

    if (excludedMethods.indexOf(methodName) === -1) {
      model.disableRemoteMethodByName(methodName);
      if (methodName.indexOf('prototype') !== 0) {
        // cover our bases with prototype method as well
        model.disableRemoteMethodByName(`prototype.${methodName}`);
      }
      hiddenMethods.push(methodName);
    }
  }
}

/**
 * Options for methodsToDisable:
 * create, upsert, replaceOrCreate, upsertWithWhere, exists, findById, replaceById,
 * find, findOne, updateAll, deleteById, count, updateAttributes, createChangeStream
 * -- can also specify related method using prefixes listed above
 * and the related model name ex for Account: (prototype.__updateById__followers, prototype.__create__tags)
 * @param model
 * @param methodsToDisable array
 */
function disableOnlyTheseMethods(model, methodsToDisable) {
  methodsToDisable.forEach((method) => {
    model.disableRemoteMethodByName(method);
  });
  reportDisabledMethod(model, methodsToDisable);
}

module.exports = (model, options) => {
  if (model && model.sharedClass) {
    const methodsToExpose = options.expose || [];
    const methodsToHide = options.hide || [];

    if (methodsToExpose.length) {
      disableAllExcept(model, methodsToExpose);
    }
    if (methodsToHide.length) {
      disableOnlyTheseMethods(model, methodsToHide);
    }
  }
};
