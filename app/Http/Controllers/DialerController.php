<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class DialerController extends Controller
{
    public function dialer(Request $request)
    {
        return Inertia::render('dialer', [
            'virtualNumbers' => $request->user()->virtualNumbers()->where('is_active', true)->get(),
        ]);
    }
}
