import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FoldersService } from './folders.service';

@Controller('sync/folders')
@UseGuards(AuthGuard('jwt'))
export class FoldersController {
    constructor(private readonly folders: FoldersService) { }

    @Get()
    list(@Request() req) {
        return this.folders.list(req.user.userId);
    }

    @Post()
    create(@Body('name') name: string, @Request() req) {
        return this.folders.create(req.user.userId, name);
    }

    @Delete(':id')
    remove(@Param('id') id: string, @Request() req) {
        return this.folders.remove(req.user.userId, id);
    }
}
