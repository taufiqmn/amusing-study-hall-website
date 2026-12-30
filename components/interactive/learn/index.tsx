import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

// Small animations for the coding lessons. Use them in lesson JSON by name:
//   { "b": "interactive", "name": "loop-ring", "props": { "lang": "java" } }
/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = ComponentType<any>
const flow = (k: 'CodePipeline' | 'BranchGate' | 'LoopRing' | 'ErrorNet' | 'ComprehensionBelt'): Any => dynamic(() => import('./Flow').then((m) => m[k] as Any))
const data = (k: 'StringSlicer' | 'CString' | 'DictDrawers' | 'LogicLights' | 'PointerLab' | 'FileModes' | 'ClassMaker' | 'FamilyTree' | 'GuessGame'): Any => dynamic(() => import('./Data').then((m) => m[k] as Any))

export const LEARN: Record<string, Any> = {
  'code-trace': dynamic(() => import('./Trace')) as Any,
  'type-jars': dynamic(() => import('./TypeJars'), { ssr: false }) as Any,
  'code-pipeline': flow('CodePipeline'),
  'branch-gate': flow('BranchGate'),
  'loop-ring': flow('LoopRing'),
  'error-net': flow('ErrorNet'),
  'comprehension-belt': flow('ComprehensionBelt'),
  'string-slicer': data('StringSlicer'),
  'c-string': data('CString'),
  'dict-drawers': data('DictDrawers'),
  'logic-lights': data('LogicLights'),
  'pointer-lab': data('PointerLab'),
  'file-modes': data('FileModes'),
  'class-maker': data('ClassMaker'),
  'family-tree': data('FamilyTree'),
  'guess-game': data('GuessGame'),
}
