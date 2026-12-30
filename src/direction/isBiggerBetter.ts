import { ToolType } from '../config';
import { classifyUnit } from './classifyUnit';
import { toolDefaultBiggerIsBetter } from './toolDefaultBiggerIsBetter';

export function isBiggerBetter(tool: ToolType, unit: string): boolean {
    if (tool === 'customBiggerIsBetter') {
        return true;
    }
    if (tool === 'customSmallerIsBetter') {
        return false;
    }

    switch (classifyUnit(unit)) {
        case 'rate':
            return true;
        case 'time':
            return false;
        default:
            return toolDefaultBiggerIsBetter(tool);
    }
}
