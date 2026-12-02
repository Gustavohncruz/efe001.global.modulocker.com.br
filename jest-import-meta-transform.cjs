const ts = require('typescript')

/** @type {import('ts-jest/dist/types').TsJestTransformerOptions} */
const factory = () => {
  return (context) => (sourceFile) => {
    function visitor(node) {
      // Match: import.meta.env.PROPERTY_NAME
      if (
        ts.isPropertyAccessExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        ts.isMetaProperty(node.expression.expression) &&
        node.expression.name.escapedText === 'env'
      ) {
        // Replace with process.env.PROPERTY_NAME
        return ts.factory.createPropertyAccessExpression(
          ts.factory.createPropertyAccessExpression(
            ts.factory.createIdentifier('process'),
            ts.factory.createIdentifier('env')
          ),
          node.name
        )
      }
      return ts.visitEachChild(node, visitor, context)
    }
    return ts.visitEachChild(sourceFile, visitor, context)
  }
}

module.exports = { name: 'import-meta-env-transform', version: '1.0.0', factory }
