'use client';
import { Printer } from '@phosphor-icons/react';
import { tombol } from '../dasar/gaya';

export const TombolCetak = ({ children = 'Cetak poster' }: { children?: string }) => <button type="button" onClick={() => window.print()} className={tombol('utama', 'sedang')}><Printer weight="fill" size={20} /> {children}</button>;
