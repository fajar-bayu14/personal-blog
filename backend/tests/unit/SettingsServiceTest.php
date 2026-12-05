<?php

use App\Libraries\SettingsService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class SettingsServiceTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testDefaultsWhenTableIsEmpty(): void
    {
        $settings = (new SettingsService($this->db))->publicSettings();

        $this->assertSame(SettingsService::DEFAULTS, $settings);
    }

    public function testUpdatePersistsAllowedKeysAndIgnoresUnknown(): void
    {
        $service = new SettingsService($this->db);

        $settings = $service->update([
            'site_name' => 'My AI Blog',
            'author_bio' => 'Writing about AI.',
            'unknown_key' => 'ignored',
        ]);

        $this->assertSame('My AI Blog', $settings['site_name']);
        $this->assertSame('Writing about AI.', $settings['author_bio']);
        $this->assertArrayNotHasKey('unknown_key', $settings);
        $this->assertSame(2, $this->db->table('settings')->countAllResults());
    }

    public function testEmptyValueRevertsToDefault(): void
    {
        $service = new SettingsService($this->db);
        $service->update(['site_name' => 'Changed']);

        $settings = $service->update(['site_name' => '']);

        $this->assertSame(SettingsService::DEFAULTS['site_name'], $settings['site_name']);
    }
}
