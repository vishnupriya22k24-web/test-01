/**
 * Parses and validates workspace blocks into an executable AST,
 * pairing IF blocks with adjacent ELSE blocks and extracting function definitions.
 */

const VALID_TYPES = new Set([
  'MOVE_FORWARD',
  'TURN_LEFT',
  'TURN_RIGHT',
  'REPEAT_2',
  'REPEAT_3',
  'REPEAT_5',
  'IF_PATH_CLEAR',
  'IF_OBSTACLE_AHEAD',
  'ELSE',
  'CREATE_FUNCTION',
  'DEFINE_FUNCTION',
  'CALL_FUNCTION',
  'START',
  'END',
]);

export function parseProgram(blocks = []) {
  const errors = [];
  const functions = {};

  function parseList(list) {
    const ast = [];
    for (let i = 0; i < list.length; i += 1) {
      const block = list[i];
      if (!block || !VALID_TYPES.has(block.type)) {
        errors.push(`Invalid instruction: ${block?.type || 'unknown'}`);
        continue;
      }

      if (block.type === 'START' || block.type === 'END') {
        ast.push({ type: block.type });
        continue;
      }

      if (
        block.type === 'CREATE_FUNCTION' ||
        block.type === 'DEFINE_FUNCTION'
      ) {
        const fnName = block.params?.name || 'myFunc';
        functions[fnName] = parseList(block.children || []);
        continue;
      }

      if (
        block.type === 'IF_PATH_CLEAR' ||
        block.type === 'IF_OBSTACLE_AHEAD'
      ) {
        const nextBlock = list[i + 1];
        let elseBranch = [];
        if (nextBlock && nextBlock.type === 'ELSE') {
          elseBranch = parseList(nextBlock.children || []);
          i += 1; // consume paired ELSE
        }
        ast.push({
          type: block.type,
          thenBranch: parseList(block.children || []),
          elseBranch,
        });
        continue;
      }

      if (block.type === 'ELSE') {
        errors.push('ELSE block must follow an IF block.');
        continue;
      }

      if (
        block.type === 'REPEAT_2' ||
        block.type === 'REPEAT_3' ||
        block.type === 'REPEAT_5'
      ) {
        const count =
          block.params?.count || Number(block.type.split('_')[1]) || 2;
        ast.push({
          type: 'REPEAT',
          count,
          body: parseList(block.children || []),
        });
        continue;
      }

      ast.push({
        type: block.type,
        params: block.params || {},
      });
    }
    return ast;
  }

  const ast = parseList(blocks);
  return { ast, functions, errors };
}
